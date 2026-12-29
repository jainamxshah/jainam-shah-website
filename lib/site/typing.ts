/** Types `full` into a field, two letters at a time. */
export function typeOut(field: { value: string }, full: string) {
  let length = 0;
  field.value = '';
  let timer: ReturnType<typeof setInterval> | undefined = setInterval(() => {
    field.value = full.slice(0, (length += 2));
    if (length >= full.length) stop();
  }, 22);

  function stop() {
    clearInterval(timer);
    timer = undefined;
  }

  return {
    running: () => timer !== undefined,
    stop,
    /** Writes the rest at once, if it is still typing. */
    finish() {
      if (timer === undefined) return;
      stop();
      field.value = full;
    },
  };
}
