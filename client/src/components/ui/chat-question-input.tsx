import { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from "react";
import type { TextareaHTMLAttributes } from "react";
import { MAX_CHAT_QUESTION_LENGTH } from "@shared/chat-limits";

/** Multiline composer: grows without pushing the conversation off a phone screen. */
export const ChatQuestionInput = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function ChatQuestionInput({ value, className = "", style, ...props }, ref) {
    const element = useRef<HTMLTextAreaElement>(null);
    useImperativeHandle(ref, () => element.current!, []);
    useLayoutEffect(() => {
      if (!element.current) return;
      element.current.style.height = "auto";
      element.current.style.height = `${Math.min(160, element.current.scrollHeight)}px`;
    }, [value]);
    return <textarea
      {...props}
      ref={element}
      value={value}
      rows={1}
      maxLength={MAX_CHAT_QUESTION_LENGTH}
      aria-label={props["aria-label"] || props.placeholder}
      className={`min-h-[44px] max-h-40 resize-none overflow-y-auto border text-base leading-6 focus:outline-none ${className}`}
      style={{ ...style, fontSize: 16 }}
    />;
  },
);
