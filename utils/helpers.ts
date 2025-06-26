// same as Object.keys(), but returns a keyof instead of a string[]
export const getKeys = <T extends object>(obj: T) =>
  Object.keys(obj) as Array<keyof T>;
