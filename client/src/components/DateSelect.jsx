import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import BlurCircle from "./BlurCircle";
import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const DateSelect = ({ dateTime, id, onSelectDate }) => {
  const [selected, setSelected] = useState(null);

  // ←— added guard to prevent runtime errors if dateTime is missing or invalid
  if (!dateTime || typeof dateTime !== "object") {
    return null;
  }

  const handleSelect = (date) => {
    setSelected(date);
    if (onSelectDate) onSelectDate(date);
  };

  return (
    <div id="dateSelect" className="pt-20 md:pt-30">
      <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-10 relative p-5 md:p-8 bg-primary/10 border border-primary/20 rounded-2xl md:rounded-3xl backdrop-blur-md">
        <BlurCircle top="-100px" left="-100px" />
        <BlurCircle top="100px" right="0px" />

        <div className="flex flex-col items-center w-full">
          <p className="text-base md:text-lg font-bold flex items-center gap-2 text-white">
            <span className="bg-primary text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">1</span>
            Chọn ngày chiếu
          </p>
          <div className={`flex items-center gap-2 md:gap-4 text-sm mt-5 p-3 md:p-4 rounded-2xl transition-all duration-500 max-w-full overflow-hidden ${!selected ? 'ring-2 ring-primary ring-offset-4 ring-offset-black animate-pulse shadow-[0_0_20px_rgba(248,69,101,0.4)]' : ''}`}>
            <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-1 max-w-full">
              {Object.keys(dateTime).map((date) => (
                <button
                  onClick={() => handleSelect(date)}
                  key={date}
                  className={`flex flex-col items-center justify-center h-14 w-14 shrink-0 rounded-2xl cursor-pointer transition-all duration-300 font-medium ${
                    selected === date
                      ? "bg-primary text-white scale-105 shadow-[0_0_15px_rgba(248,69,101,0.6)]"
                      : "bg-white/5 border border-white/10 hover:border-primary/50 text-gray-300"
                  }`}
                >
                  <span className="text-base font-bold leading-none">{new Date(date).getDate()}</span>
                  <span className="text-[10px] uppercase tracking-wider text-gray-400 mt-0.5">
                    Thg {new Date(date).getMonth() + 1}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DateSelect;
