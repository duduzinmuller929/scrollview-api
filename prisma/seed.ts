import { PLAN_SLUG, PLAN_UNLIMITED } from "../src/constants/plans";
import { prisma } from "../src/plugins/prisma";

type PlanSeed = {
  name: string;
  slug: string;
  priceCents: number;
  currency: string;
  billingInterval: string;
  generationsPerMonth: number;
  videoUploadLimit: number;
  storageLimitMb: number;
  maxProjects: number;
  analyticsEnabled: boolean;
  schedulingEnabled: boolean;
  features: string[];
};

const PLANS: PlanSeed[] = [
  {
    name: "Free",
    slug: PLAN_SLUG.free,
    priceCents: 0,
    currency: "BRL",
    billingInterval: "month",
    generationsPerMonth: 10,
    videoUploadLimit: 5,
    storageLimitMb: 1024,
    maxProjects: 1,
    analyticsEnabled: false,
    schedulingEnabled: false,
    features: ["10 gerações por mês", "1 projeto", "Ideias de vídeos", "Hooks básicos"],
  },
  {
    name: "Pro",
    slug: PLAN_SLUG.pro,
    priceCents: 7_900,
    currency: "BRL",
    billingInterval: "month",
    generationsPerMonth: 200,
    videoUploadLimit: 50,
    storageLimitMb: 10_240,
    maxProjects: 5,
    analyticsEnabled: true,
    schedulingEnabled: false,
    features: [
      "200 gerações por mês",
      "5 projetos",
      "Roteiros completos",
      "Hooks virais",
      "Legendas otimizadas",
      "Analytics de performance",
    ],
  },
  {
    name: "Premium",
    slug: PLAN_SLUG.premium,
    priceCents: 19_900,
    currency: "BRL",
    billingInterval: "month",
    generationsPerMonth: PLAN_UNLIMITED,
    videoUploadLimit: PLAN_UNLIMITED,
    storageLimitMb: PLAN_UNLIMITED,
    maxProjects: PLAN_UNLIMITED,
    analyticsEnabled: true,
    schedulingEnabled: true,
    features: [
      "Gerações ilimitadas",
      "Projetos ilimitados",
      "Todas as funcionalidades",
      "Analytics avançado",
      "Agendamento de posts",
      "Suporte prioritário",
    ],
  },
];

async function main() {
  for (const plan of PLANS) {
    const { slug, ...rest } = plan;
    await prisma.plan.upsert({
      where: { slug },
      create: plan,
      update: rest,
    });
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
