export default function Home() {
  const blocks = [
    "Block One",
    "Block Two",
    "Block Three",
    "Block Four",
    "Block Five",
    "Block Six"
  ];

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {blocks.map((text, index) => (
          <div
            key={index}
            className="aspect-square border-2 border-gray-800 rounded-lg flex items-center justify-center bg-white hover:bg-gray-50 transition-colors"
          >
            <span className="text-xl font-medium text-gray-800">{text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
