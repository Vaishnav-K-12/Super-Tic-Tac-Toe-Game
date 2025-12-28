import { cn } from "@/lib/utils";

export const IconX = ({ className, ...props }: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={cn("w-full h-full text-blue-500", className)}
    {...props}
  >
    <line x1="18" y1="6" x2="6" y2="18" className="line-1" />
    <line x1="6" y1="6" x2="18" y2="18" className="line-2" />
    <style jsx>{`
      .line-1, .line-2 {
        stroke-dasharray: 20;
        stroke-dashoffset: 20;
        animation: draw 0.3s ease-out forwards;
      }
      .line-2 {
        animation-delay: 0.1s;
      }
      @keyframes draw {
        to {
          stroke-dashoffset: 0;
        }
      }
    `}</style>
  </svg>
);

export const IconO = ({ className, ...props }: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={cn("w-full h-full text-pink-500", className)}
    {...props}
  >
    <circle cx="12" cy="12" r="9" className="circle" />
    <style jsx>{`
      .circle {
        stroke-dasharray: 60;
        stroke-dashoffset: 60;
        animation: draw-circle 0.4s ease-out forwards;
      }
      @keyframes draw-circle {
        to {
          stroke-dashoffset: 0;
        }
      }
    `}</style>
  </svg>
);
