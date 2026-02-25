import { useState } from 'react';
import { motion } from 'motion/react';
import { GoogleGenAI, GenerateContentResponse, Type } from '@google/genai';
import { UploadCloud } from 'lucide-react';

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [outfitIdeas, setOutfitIdeas] = useState<Array<{ idea: string; score: number; explanation: string }> | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const generateOutfit = async () => {
    if (!image) {
      setError('Please upload an image first.');
      return;
    }

    setLoading(true);
    setError(null);
    setOutfitIdeas(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const imagePart = {
        inlineData: {
          mimeType: 'image/jpeg',
          data: image.split(',')[1],
        },
      };
      const textPart = {
        text: 'Analyze this garment and suggest 3 sustainable outfit ideas, including a sustainability score for each item (0-100) and a brief explanation. Provide the output as a JSON array of objects, each with \"idea\", \"score\", and \"explanation\" properties.',
      };

      const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: { parts: [imagePart, textPart] },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                idea: { type: Type.STRING },
                score: { type: Type.NUMBER },
                explanation: { type: Type.STRING },
              },
            },
          },
        },
      });

      const parsedResponse = JSON.parse(response.text);
      setOutfitIdeas(parsedResponse);
    } catch (err) {
      console.error('Error generating outfit:', err);
      setError('Failed to generate outfit ideas. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-[#f5f5f0] font-sans text-[#1a1a1a]"
    >
      <header className="container mx-auto px-4 py-6 flex justify-between items-center">
        <h1 className="text-4xl font-serif font-bold text-[#5A5A40]">ThreadAI</h1>
        <nav>
          <ul className="flex space-x-6">
            <li>
              <a href="#" className="text-lg hover:text-[#5A5A40] transition-colors duration-200">Home</a>
            </li>
            <li>
              <a href="#" className="text-lg hover:text-[#5A5A40] transition-colors duration-200">Wardrobe</a>
            </li>
            <li>
              <a href="#" className="text-lg hover:text-[#5A5A40] transition-colors duration-200">Profile</a>
            </li>
          </ul>
        </nav>
      </header>

      <main className="container mx-auto px-4 py-8">
        <section className="bg-white rounded-3xl shadow-lg p-8 mb-12 flex flex-col items-center justify-center text-center">
          <h2 className="text-3xl font-serif font-semibold mb-4">Scan Your Garment</h2>
          <p className="text-lg text-gray-600 mb-8 max-w-2xl">Upload an image of your clothing item to get personalized, sustainable outfit suggestions and a detailed sustainability score.</p>

          <div className="relative w-full max-w-md h-64 border-2 border-dashed border-[#5A5A40] rounded-2xl flex items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors duration-200">
            <input
              type="file"
              accept="image/*"
              className="absolute inset-0 opacity-0 cursor-pointer"
              onChange={handleImageUpload}
            />
            {image ? (
              <img src={image} alt="Uploaded Garment" className="max-h-full max-w-full object-contain rounded-xl" />
            ) : (
              <div className="flex flex-col items-center text-[#5A5A40]">
                <UploadCloud size={48} />
                <span className="mt-2 text-lg font-medium">Drag & Drop or Click to Upload</span>
              </div>
            )}
          </div>

          {image && (
            <button
              onClick={generateOutfit}
              disabled={loading}
              className="olive-button mt-8 px-8 py-3 text-lg font-medium rounded-full transition-all duration-300 ease-in-out
                bg-[#5A5A40] text-white hover:bg-[#4a4a35] focus:outline-none focus:ring-2 focus:ring-[#5A5A40] focus:ring-opacity-50"
            >
              {loading ? 'Generating...' : 'Generate Outfit Ideas'}
            </button>
          )}

          {error && <p className="text-red-500 mt-4 text-lg">{error}</p>}
        </section>

        {outfitIdeas && outfitIdeas.length > 0 && (
          <section className="bg-white rounded-3xl shadow-lg p-8">
            <h2 className="text-3xl font-serif font-semibold mb-6 text-center">Your Sustainable Outfit Ideas</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {outfitIdeas.map((idea, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="card p-6 rounded-2xl shadow-sm border border-gray-100"
                >
                  <h3 className="text-xl font-serif font-medium mb-3 text-[#5A5A40]">Outfit {index + 1}</h3>
                  <p className="text-gray-700 mb-4">{idea.idea}</p>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span className="font-medium">Sustainability Score: <span className="text-[#5A5A40] font-bold">{idea.score}/100</span></span>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">{idea.explanation}</p>
                </motion.div>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer className="container mx-auto px-4 py-6 text-center text-gray-500 text-sm">
        &copy; {new Date().getFullYear()} ThreadAI. All rights reserved.
      </footer>
    </motion.div>
  );
}
