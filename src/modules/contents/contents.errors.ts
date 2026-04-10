export class ContentNotFoundError extends Error {
  constructor(readonly contentId: string) {
    super("Content not found: " + contentId);
    this.name = "ContentNotFoundError";
  }
}

export class ContentNotCreatedError extends Error {
  constructor() {
    super("Content not created");
    this.name = "ContentNotCreatedError";
  }
}
