import React, { useState, useEffect, useRef } from "react";

interface TypewriterProps {
  words: string[];
  wait?: number;
  speed?: number;
  className?: string;
  loop?: boolean;
  cursorColor?: string;
  onComplete?: () => void;
}

const Typewriter: React.FC<TypewriterProps> = ({
  words,
  wait = 3000,
  speed = 100,
  className = "",
  loop = true,
  cursorColor = "#ff6b35",
  onComplete,
}) => {
  const [displayText, setDisplayText] = useState("");
  const [wordIndex, setWordIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (words.length === 0) return;

    const type = () => {
      if (isCompleted && !loop) return;

      const current = wordIndex % words.length;
      const fullText = words[current];

      if (isDeleting) {
        setDisplayText(fullText.substring(0, displayText.length - 1));
      } else {
        setDisplayText(fullText.substring(0, displayText.length + 1));
      }

      let typeSpeed = speed;
      if (isDeleting) {
        typeSpeed /= 2;
      }

      if (!isDeleting && displayText === fullText) {
        // Finished typing current word
        typeSpeed = wait;
        //setIsDeleting(true);

        // Check if we should complete (not loop and on last word)
        if (!loop && wordIndex === words.length - 1) {
          setIsCompleted(true);
          onComplete?.();
          return;
        }
      } else if (isDeleting && displayText === "") {
        // Finished deleting current word
        //setIsDeleting(false);
        setWordIndex((prev) => prev + 1);
        typeSpeed = 500;
      }

      timeoutRef.current = setTimeout(type, typeSpeed);
    };

    timeoutRef.current = setTimeout(type, speed);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [
    displayText,
    wordIndex,
    isDeleting,
    words,
    wait,
    speed,
    loop,
    isCompleted,
    onComplete,
  ]);

  // Convert \n to <br> tags for rendering
  const formatText = (text: string) => {
    return text.split("\n").map((line, index) => (
      <React.Fragment key={index}>
        {line}
        {index < text.split("\n").length - 1 && <br />}
      </React.Fragment>
    ));
  };

  return (
    <div
      className={`typewriter ${className} text-[16px] !text-white font-medium`}
    >
      <span className="text">{formatText(displayText)}</span>
    </div>
  );
};

// Fast Typewriter Demo Component
const TypeWriter = ({ words }: { words: string }) => {
  return (
    <div>
      <div className="">
        <Typewriter
          words={[words]}
          wait={1500}
          speed={70}
          className="text-white text-2xl"
          cursorColor="white"
        />
      </div>
    </div>
  );
};

export default TypeWriter;
