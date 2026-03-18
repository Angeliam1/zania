import React from 'react';

const brands = [
  { name: 'Samsung', style: 'font-bold text-lg tracking-wider text-primary' },
  { name: 'TECNO', style: 'font-bold text-lg tracking-widest text-primary' },
  { name: 'LG', style: 'font-bold text-2xl text-primary' },
  { name: 'Canon', style: 'font-bold text-lg italic text-destructive' },
  { name: 'Hisense', style: 'font-bold text-lg text-primary' },
  { name: 'Sony', style: 'font-bold text-lg text-primary' },
];

const BrandShowcase = () => {
  return (
    <section className="px-3 md:px-4 lg:px-6 py-4">
      <h2 className="text-sm md:text-base font-bold text-foreground mb-3">Top Brands</h2>
      <div className="bg-card rounded-xl border border-border/30 shadow-sm">
        <div className="flex items-center gap-0 divide-x divide-border/30 overflow-x-auto scrollbar-hide">
          {brands.map((brand) => (
            <div
              key={brand.name}
              className="flex items-center justify-center px-6 md:px-10 py-4 shrink-0 hover:bg-muted/30 transition-colors cursor-pointer min-w-[120px]"
            >
              <span className={brand.style}>{brand.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BrandShowcase;
