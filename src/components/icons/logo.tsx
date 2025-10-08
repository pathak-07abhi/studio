import { cn } from "@/lib/utils";

export function Logo({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <div className={cn("flex items-center gap-2 text-lg font-bold", className)}>
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="text-primary"
        {...props}
      >
        <path
          d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 12V12.01"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M21.17 8C20.2541 9.42136 18.983 10.6033 17.4853 11.4116C15.9877 12.22 14.3193 12.6282 12.6303 12.6039C10.9413 12.5796 9.28297 12.1235 7.82203 11.2755C6.36109 10.4275 5.14698 9.21332 4.29999 7.75"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M2.83002 16C3.74591 14.5786 5.01701 13.3967 6.51468 12.5884C8.01234 11.78 9.68075 11.3718 11.3697 11.3961C13.0587 11.4204 14.717 11.8765 16.178 12.7245C17.6389 13.5725 18.853 14.7867 19.7 16.25"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-headline">Bitbybit</span>
    </div>
  );
}
