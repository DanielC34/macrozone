export const Dashboard = () => {
  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center">
        <h1 className="text-3xl font-black tracking-tighter uppercase italic text-fitness-accent">
          Vantage
        </h1>
        <div className="w-10 h-10 rounded-full bg-fitness-gray border border-fitness-accent/30" />
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <p className="text-fitness-accent text-sm font-bold uppercase tracking-wider">Protein</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-4xl font-black">185</span>
            <span className="text-gray-500 font-bold">/ 220g</span>
          </div>
          <div className="h-1.5 bg-fitness-gray rounded-full mt-4 overflow-hidden">
            <div className="h-full bg-fitness-accent w-3/4" />
          </div>
        </div>

        <div className="card">
          <p className="text-fitness-accent text-sm font-bold uppercase tracking-wider">Carbs</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-4xl font-black">120</span>
            <span className="text-gray-500 font-bold">/ 300g</span>
          </div>
          <div className="h-1.5 bg-fitness-gray rounded-full mt-4 overflow-hidden">
            <div className="h-full bg-fitness-accent w-1/3" />
          </div>
        </div>

        <div className="card">
          <p className="text-fitness-accent text-sm font-bold uppercase tracking-wider">Fats</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-4xl font-black">45</span>
            <span className="text-gray-500 font-bold">/ 80g</span>
          </div>
          <div className="h-1.5 bg-fitness-gray rounded-full mt-4 overflow-hidden">
            <div className="h-full bg-fitness-accent w-1/2" />
          </div>
        </div>
      </div>

      <section className="card bg-gradient-to-br from-fitness-dark to-fitness-black">
        <h2 className="text-xl font-bold mb-4">Quick Log</h2>
        <div className="flex gap-2">
          <button className="btn-primary flex-1">
            Breakfast
          </button>
          <button className="btn-primary flex-1 bg-fitness-gray text-white border border-fitness-accent/20">
            Lunch
          </button>
        </div>
      </section>
      
      {!navigator.onLine && (
        <div className="bg-orange-500/10 border border-orange-500/50 p-3 rounded-lg text-orange-500 text-sm text-center font-bold">
          Offline Mode: Data is read-only from cache.
        </div>
      )}
    </div>
  );
};
