export const contactSubjects = [
  "General question", "Report a correction", "Suggest an object", "Website feedback",
];

export function validateContact(fields) {
  const data = {
    name: fields.name.trim(),
    subject: fields.subject,
    message: fields.message.trim(),
  };
  if (data.name.length < 2 || data.name.length > 80) throw new Error("Enter a name between 2 and 80 characters.");
  if (!contactSubjects.includes(data.subject)) throw new Error("Choose a subject.");
  if (data.message.length < 20 || data.message.length > 1500) throw new Error("Write a message between 20 and 1,500 characters.");
  return data;
}

export function validatePasswords(password, confirm, current = "") {
  if (password.length < 8) throw new Error("Use at least 8 characters for your new password.");
  if (password !== confirm) throw new Error("The passwords do not match.");
  if (password === current) throw new Error("Choose a password different from your current password.");
}

export function validateCatalog(value) {
  if (!value?.categories || typeof value.categories !== "object" || !Object.keys(value.categories).length) {
    throw new Error("No catalog is available yet. Ask the project owner to check the catalog/categories data in Firebase.");
  }
  for (const category of Object.values(value.categories)) {
    if (typeof category?.name !== "string" || typeof category.description !== "string" || !category.objects || !Object.keys(category.objects).length) {
      throw new Error("A catalog category is incomplete. Please contact the project owner.");
    }
    for (const item of Object.values(category.objects)) {
      for (const field of ["name", "summary", "description", "type", "size", "location", "orbit", "fact", "image", "alt", "credit", "source"]) {
        if (typeof item?.[field] !== "string" || !item[field].trim()) throw new Error("An object has missing details. Please contact the project owner.");
      }
      if (!item.image.startsWith("https://") || !item.source.startsWith("https://")) throw new Error("An object has an invalid image or source link.");
    }
  }
  return value;
}

export function sortedEntries(items) {
  return Object.entries(items).sort((a, b) => (a[1].order ?? 0) - (b[1].order ?? 0));
}
