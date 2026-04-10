import { PrismaClientKnownRequestError } from "@prisma/client/runtime/client";

import { prisma } from "../../plugins/prisma";
import { ContentNotFoundError } from "./contents.errors";
import type { CreateContentType, UpdateContentType } from "./contents.types";

export async function listContent() {
  return prisma.content.findMany();
}

export async function getContentById(contentId: string) {
  return prisma.content.findUnique({ where: { id: contentId } });
}

export async function createContent(createContentParams: CreateContentType) {
  return await prisma.content.create({
    data: {
      id: createContentParams.id,
      projectId: createContentParams.projectId,
      type: createContentParams.type,
      content: createContentParams.content,
    },
  });
}

export async function updateContent(contentId: string, updateContentParams: UpdateContentType) {
  try {
    const content = await prisma.content.update({
      where: { id: contentId },
      data: updateContentParams,
    });

    return content;
  } catch (error) {
    if (error instanceof PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        throw new ContentNotFoundError(contentId);
      }
    }

    throw error;
  }
}

export async function deleteContent(contentId: string) {
  try {
    const content = await prisma.content.delete({
      where: { id: contentId },
    });

    return content;
  } catch (error) {
    if (error instanceof PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        throw new ContentNotFoundError(contentId);
      }
    }

    throw error;
  }
}
