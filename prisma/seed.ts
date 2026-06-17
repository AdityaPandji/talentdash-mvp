import { Currency, Level, PrismaClient, Source } from "@prisma/client";
import { slugify, toNormalizedCompanyName } from "../lib/normalize";

const prisma = new PrismaClient();

const companies = [
  ["Google", "Internet", "Mountain View, CA", 1998, "100,000+"],
  ["Amazon", "E-commerce and Cloud", "Seattle, WA", 1994, "100,000+"],
  ["Meta", "Social Technology", "Menlo Park, CA", 2004, "50,001-100,000"],
  ["Microsoft", "Software and Cloud", "Redmond, WA", 1975, "100,000+"],
  ["Flipkart", "E-commerce", "Bengaluru, India", 2007, "10,001-50,000"],
  ["Meesho", "E-commerce", "Bengaluru, India", 2015, "1,001-5,000"],
  ["NVIDIA", "Semiconductors", "Santa Clara, CA", 1993, "10,001-50,000"],
  ["TCS", "IT Services", "Mumbai, India", 1968, "100,000+"],
  ["Infosys", "IT Services", "Bengaluru, India", 1981, "100,000+"],
  ["Wipro", "IT Services", "Bengaluru, India", 1945, "100,000+"],
  ["Razorpay", "Fintech", "Bengaluru, India", 2014, "1,001-5,000"],
  ["Zepto", "Quick Commerce", "Mumbai, India", 2021, "1,001-5,000"]
] as const;

const salaryRows = [
  ["Google", "Software Engineer", Level.L3, "Bengaluru", Currency.INR, 2, 2800000, 350000, 1200000, Source.CONTRIBUTOR, 0.91, true],
  ["Google", "Software Engineer", Level.L4, "Bengaluru", Currency.INR, 4, 4300000, 700000, 2400000, Source.CONTRIBUTOR, 0.94, true],
  ["Google", "Senior Software Engineer", Level.L5, "Hyderabad", Currency.INR, 7, 6200000, 1200000, 4200000, Source.SCRAPED, 0.86, false],
  ["Google", "Staff Software Engineer", Level.STAFF, "San Francisco", Currency.USD, 11, 235000, 40000, 210000, Source.CONTRIBUTOR, 0.92, true],
  ["Google", "Principal Engineer", Level.PRINCIPAL, "London", Currency.GBP, 15, 180000, 35000, 175000, Source.CONTRIBUTOR, 0.89, true],
  ["Google", "Product Engineer", Level.IC4, "Pune", Currency.INR, 4, 3600000, 400000, 1500000, Source.AI_INFERRED, 0.7, false],
  ["Google", "Data Engineer", Level.IC5, "Mumbai", Currency.INR, 6, 5200000, 850000, 2600000, Source.SCRAPED, 0.82, false],
  ["Amazon", "Software Development Engineer", Level.SDE_I, "Bengaluru", Currency.INR, 1, 2400000, 250000, 900000, Source.CONTRIBUTOR, 0.9, true],
  ["Amazon", "Software Development Engineer", Level.SDE_II, "Hyderabad", Currency.INR, 4, 3900000, 650000, 1800000, Source.CONTRIBUTOR, 0.9, true],
  ["Amazon", "Software Development Engineer", Level.SDE_III, "Delhi", Currency.INR, 7, 5600000, 900000, 3200000, Source.SCRAPED, 0.83, false],
  ["Amazon", "Backend Engineer", Level.L5, "Pune", Currency.INR, 6, 5000000, 0, 2600000, Source.CONTRIBUTOR, 0.88, true],
  ["Amazon", "Applied Scientist", Level.L6, "San Francisco", Currency.USD, 9, 210000, 30000, 180000, Source.CONTRIBUTOR, 0.88, true],
  ["Amazon", "Cloud Engineer", Level.IC4, "London", Currency.GBP, 5, 98000, 12000, 45000, Source.SCRAPED, 0.8, false],
  ["Amazon", "Engineering Manager", Level.STAFF, "Mumbai", Currency.INR, 12, 7200000, 1500000, 5000000, Source.CONTRIBUTOR, 0.84, true],
  ["Meta", "Software Engineer", Level.IC4, "London", Currency.GBP, 4, 105000, 15000, 70000, Source.CONTRIBUTOR, 0.9, true],
  ["Meta", "Software Engineer", Level.IC5, "San Francisco", Currency.USD, 6, 205000, 25000, 220000, Source.CONTRIBUTOR, 0.93, true],
  ["Meta", "Senior Product Engineer", Level.L5, "Bengaluru", Currency.INR, 7, 6800000, 1000000, 4500000, Source.SCRAPED, 0.83, false],
  ["Meta", "Infrastructure Engineer", Level.L6, "Hyderabad", Currency.INR, 9, 8500000, 1600000, 7000000, Source.CONTRIBUTOR, 0.89, true],
  ["Meta", "Staff Engineer", Level.STAFF, "London", Currency.GBP, 12, 160000, 25000, 150000, Source.CONTRIBUTOR, 0.87, true],
  ["Meta", "Machine Learning Engineer", Level.IC5, "Delhi", Currency.INR, 6, 6100000, 900000, 3900000, Source.AI_INFERRED, 0.68, false],
  ["Meta", "Frontend Engineer", Level.L4, "Mumbai", Currency.INR, 3, 4000000, 500000, 1900000, Source.SCRAPED, 0.81, false],
  ["Microsoft", "Software Engineer", Level.L3, "Hyderabad", Currency.INR, 2, 2200000, 250000, 700000, Source.CONTRIBUTOR, 0.92, true],
  ["Microsoft", "Software Engineer II", Level.L4, "Bengaluru", Currency.INR, 4, 3400000, 550000, 1300000, Source.CONTRIBUTOR, 0.91, true],
  ["Microsoft", "Senior Software Engineer", Level.L5, "Pune", Currency.INR, 7, 5000000, 900000, 2400000, Source.SCRAPED, 0.84, false],
  ["Microsoft", "Principal Software Engineer", Level.PRINCIPAL, "San Francisco", Currency.USD, 14, 245000, 50000, 230000, Source.CONTRIBUTOR, 0.91, true],
  ["Microsoft", "Cloud Solution Engineer", Level.IC4, "London", Currency.GBP, 5, 92000, 10000, 30000, Source.SCRAPED, 0.78, false],
  ["Microsoft", "Data Platform Engineer", Level.IC5, "Delhi", Currency.INR, 6, 4500000, 700000, 1600000, Source.AI_INFERRED, 0.7, false],
  ["Microsoft", "Security Engineer", Level.SDE_II, "Mumbai", Currency.INR, 4, 3300000, 450000, 1100000, Source.CONTRIBUTOR, 0.86, true],
  ["Flipkart", "Software Development Engineer", Level.SDE_I, "Bengaluru", Currency.INR, 2, 1800000, 250000, 500000, Source.CONTRIBUTOR, 0.89, true],
  ["Flipkart", "Software Development Engineer", Level.SDE_II, "Bengaluru", Currency.INR, 5, 3200000, 600000, 900000, Source.CONTRIBUTOR, 0.9, true],
  ["Flipkart", "Senior Software Engineer", Level.SDE_III, "Hyderabad", Currency.INR, 7, 4700000, 800000, 1600000, Source.SCRAPED, 0.82, false],
  ["Flipkart", "Architect", Level.STAFF, "Pune", Currency.INR, 11, 6500000, 1200000, 2500000, Source.CONTRIBUTOR, 0.86, true],
  ["Flipkart", "Backend Engineer", Level.L4, "Mumbai", Currency.INR, 4, 2900000, 450000, 700000, Source.SCRAPED, 0.79, false],
  ["Flipkart", "Data Engineer", Level.L5, "Delhi", Currency.INR, 6, 4200000, 650000, 1300000, Source.CONTRIBUTOR, 0.85, true],
  ["Flipkart", "Mobile Engineer", Level.L3, "Bengaluru", Currency.INR, 1.5, 1600000, 200000, 400000, Source.AI_INFERRED, 0.67, false],
  ["Meesho", "Software Engineer", Level.SDE_I, "Bengaluru", Currency.INR, 1, 1700000, 150000, 600000, Source.CONTRIBUTOR, 0.87, true],
  ["Meesho", "Software Engineer II", Level.SDE_II, "Bengaluru", Currency.INR, 4, 3000000, 500000, 1400000, Source.CONTRIBUTOR, 0.88, true],
  ["Meesho", "Senior Backend Engineer", Level.SDE_III, "Hyderabad", Currency.INR, 6, 4500000, 750000, 2200000, Source.SCRAPED, 0.79, false],
  ["Meesho", "Staff Engineer", Level.STAFF, "Pune", Currency.INR, 10, 6200000, 1200000, 4200000, Source.CONTRIBUTOR, 0.84, true],
  ["Meesho", "Frontend Engineer", Level.L4, "Mumbai", Currency.INR, 3, 2600000, 300000, 1000000, Source.AI_INFERRED, 0.69, false],
  ["Meesho", "Data Scientist", Level.L5, "Delhi", Currency.INR, 5, 3800000, 500000, 1800000, Source.SCRAPED, 0.77, false],
  ["Meesho", "Platform Engineer", Level.IC4, "Bengaluru", Currency.INR, 5, 3400000, 450000, 1600000, Source.CONTRIBUTOR, 0.82, true],
  ["NVIDIA", "Systems Software Engineer", Level.L3, "Bengaluru", Currency.INR, 2, 3000000, 300000, 1200000, Source.CONTRIBUTOR, 0.9, true],
  ["NVIDIA", "GPU Software Engineer", Level.L4, "Hyderabad", Currency.INR, 5, 4700000, 700000, 2600000, Source.CONTRIBUTOR, 0.91, true],
  ["NVIDIA", "Senior CUDA Engineer", Level.L5, "Pune", Currency.INR, 8, 6800000, 1200000, 5000000, Source.SCRAPED, 0.83, false],
  ["NVIDIA", "Principal Engineer", Level.PRINCIPAL, "San Francisco", Currency.USD, 16, 270000, 65000, 500000, Source.CONTRIBUTOR, 0.94, true],
  ["NVIDIA", "ML Infrastructure Engineer", Level.IC5, "London", Currency.GBP, 7, 130000, 20000, 110000, Source.CONTRIBUTOR, 0.88, true],
  ["NVIDIA", "Verification Engineer", Level.IC4, "Delhi", Currency.INR, 5, 4100000, 550000, 2100000, Source.AI_INFERRED, 0.71, false],
  ["NVIDIA", "Compiler Engineer", Level.STAFF, "Mumbai", Currency.INR, 11, 7600000, 1500000, 6200000, Source.SCRAPED, 0.8, false],
  ["TCS", "Systems Engineer", Level.SDE_I, "Mumbai", Currency.INR, 1, 650000, 50000, 0, Source.CONTRIBUTOR, 0.89, true],
  ["TCS", "IT Analyst", Level.SDE_II, "Pune", Currency.INR, 4, 1100000, 90000, 0, Source.CONTRIBUTOR, 0.89, true],
  ["TCS", "Assistant Consultant", Level.SDE_III, "Bengaluru", Currency.INR, 8, 1800000, 150000, 0, Source.SCRAPED, 0.82, false],
  ["TCS", "Cloud Engineer", Level.L4, "Hyderabad", Currency.INR, 5, 1500000, 120000, 0, Source.AI_INFERRED, 0.72, false],
  ["TCS", "Consultant", Level.L5, "Delhi", Currency.INR, 10, 2400000, 250000, 0, Source.CONTRIBUTOR, 0.84, true],
  ["TCS", "Principal Consultant", Level.PRINCIPAL, "London", Currency.GBP, 16, 85000, 8000, 0, Source.SCRAPED, 0.76, false],
  ["Infosys", "Specialist Programmer", Level.SDE_I, "Bengaluru", Currency.INR, 2, 900000, 80000, 0, Source.CONTRIBUTOR, 0.88, true],
  ["Infosys", "Technology Analyst", Level.SDE_II, "Hyderabad", Currency.INR, 4, 1250000, 110000, 0, Source.CONTRIBUTOR, 0.88, true],
  ["Infosys", "Technology Lead", Level.SDE_III, "Pune", Currency.INR, 8, 2100000, 200000, 0, Source.SCRAPED, 0.81, false],
  ["Infosys", "Consultant", Level.L5, "Delhi", Currency.INR, 9, 2600000, 300000, 0, Source.CONTRIBUTOR, 0.84, true],
  ["Infosys", "Principal Consultant", Level.PRINCIPAL, "London", Currency.GBP, 15, 78000, 10000, 0, Source.SCRAPED, 0.75, false],
  ["Infosys", "Data Engineer", Level.IC4, "Mumbai", Currency.INR, 5, 1600000, 120000, 0, Source.AI_INFERRED, 0.7, false],
  ["Wipro", "Project Engineer", Level.SDE_I, "Bengaluru", Currency.INR, 1, 600000, 50000, 0, Source.CONTRIBUTOR, 0.87, true],
  ["Wipro", "Senior Project Engineer", Level.SDE_II, "Pune", Currency.INR, 4, 1050000, 90000, 0, Source.CONTRIBUTOR, 0.87, true],
  ["Wipro", "Technical Lead", Level.SDE_III, "Hyderabad", Currency.INR, 8, 1900000, 180000, 0, Source.SCRAPED, 0.8, false],
  ["Wipro", "Architect", Level.STAFF, "Delhi", Currency.INR, 12, 3300000, 400000, 0, Source.CONTRIBUTOR, 0.82, true],
  ["Wipro", "Cloud Consultant", Level.IC4, "London", Currency.GBP, 6, 72000, 7000, 0, Source.AI_INFERRED, 0.69, false],
  ["Wipro", "Engineering Lead", Level.L5, "Mumbai", Currency.INR, 9, 2500000, 250000, 0, Source.SCRAPED, 0.77, false],
  ["Razorpay", "Software Engineer", Level.SDE_I, "Bengaluru", Currency.INR, 2, 1900000, 200000, 800000, Source.CONTRIBUTOR, 0.9, true],
  ["Razorpay", "Software Engineer II", Level.SDE_II, "Bengaluru", Currency.INR, 4, 3400000, 550000, 1600000, Source.CONTRIBUTOR, 0.91, true],
  ["Razorpay", "Senior Backend Engineer", Level.SDE_III, "Pune", Currency.INR, 7, 5200000, 900000, 3000000, Source.SCRAPED, 0.83, false],
  ["Razorpay", "Staff Engineer", Level.STAFF, "Hyderabad", Currency.INR, 11, 7600000, 1400000, 6000000, Source.CONTRIBUTOR, 0.87, true],
  ["Razorpay", "Payments Engineer", Level.L4, "Mumbai", Currency.INR, 4, 3100000, 400000, 1300000, Source.AI_INFERRED, 0.73, false],
  ["Razorpay", "Risk Platform Engineer", Level.L5, "Delhi", Currency.INR, 6, 4600000, 800000, 2600000, Source.SCRAPED, 0.79, false],
  ["Zepto", "Software Engineer", Level.SDE_I, "Mumbai", Currency.INR, 1, 1800000, 150000, 900000, Source.CONTRIBUTOR, 0.88, true],
  ["Zepto", "Software Engineer II", Level.SDE_II, "Bengaluru", Currency.INR, 3, 3300000, 450000, 2200000, Source.CONTRIBUTOR, 0.89, true],
  ["Zepto", "Senior Platform Engineer", Level.SDE_III, "Pune", Currency.INR, 6, 5200000, 800000, 5200000, Source.CONTRIBUTOR, 0.9, true],
  ["Zepto", "Staff Engineer", Level.STAFF, "Bengaluru", Currency.INR, 10, 8500000, 1800000, 9500000, Source.SCRAPED, 0.81, false],
  ["Zepto", "Principal Engineer", Level.PRINCIPAL, "San Francisco", Currency.USD, 13, 230000, 50000, 300000, Source.CONTRIBUTOR, 0.86, true],
  ["Zepto", "Mobile Engineer", Level.L4, "Hyderabad", Currency.INR, 4, 2900000, 300000, 1700000, Source.AI_INFERRED, 0.7, false],
  ["Zepto", "Data Engineer", Level.IC5, "Delhi", Currency.INR, 6, 4800000, 700000, 4000000, Source.SCRAPED, 0.78, false],
  ["Zepto", "Frontend Engineer", Level.IC4, "London", Currency.GBP, 5, 90000, 12000, 65000, Source.CONTRIBUTOR, 0.82, true]
] as const;

async function main() {
  await prisma.salary.deleteMany();
  await prisma.company.deleteMany();

  const companyMap = new Map<string, string>();

  for (const [name, industry, headquarters, foundedYear, headcountRange] of companies) {
    const company = await prisma.company.create({
      data: {
        name,
        slug: slugify(name),
        normalized_name: toNormalizedCompanyName(name),
        industry,
        headquarters,
        founded_year: foundedYear,
        headcount_range: headcountRange
      }
    });
    companyMap.set(name, company.id);
  }

  await prisma.salary.createMany({
    data: salaryRows.map(
      ([company, role, level, location, currency, experience, base, bonus, stock, source, confidence, verified], index) => ({
        company_id: companyMap.get(company)!,
        role,
        level,
        location,
        currency,
        experience_years: experience,
        base_salary: base,
        bonus,
        stock,
        total_compensation: base + bonus + stock,
        source,
        confidence_score: confidence,
        is_verified: verified,
        submitted_at: new Date(Date.now() - index * 1000 * 60 * 60 * 18)
      })
    )
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
