import { BsCheck, BsCheckAll, BsClock } from "react-icons/bs";

/**
 * Message delivery ticks:
 *   pending   -> clock
 *   sent      -> single grey tick
 *   delivered -> double grey tick
 *   read      -> double blue tick
 */
export function Ticks({ status, pending }) {
  if (pending) return <BsClock size={13} color="var(--wa-tick)" />;

  if (status === "read") {
    return <BsCheckAll size={16} color="var(--wa-tick-blue)" />;
  }
  if (status === "delivered") {
    return <BsCheckAll size={16} color="var(--wa-tick)" />;
  }
  return <BsCheck size={16} color="var(--wa-tick)" />;
}
