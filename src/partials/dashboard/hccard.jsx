
import React from 'react';

function HCCard({ title, value, unit, description }) {
  return (
    <div className="col-span-full sm:col-span-6 xl:col-span-4 bg-white dark:bg-gray-800 shadow-xs rounded-xl border border-gray-200 dark:border-gray-700 p-5">
      <div className="flex flex-col">
        <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">
          {title}
        </h2>

        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-gray-800 dark:text-gray-100">
            {value}
          </span>

          {unit && (
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {unit}
            </span>
          )}
        </div>

        {description && (
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

export default HCCard;
