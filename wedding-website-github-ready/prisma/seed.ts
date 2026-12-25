import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const prisma = new PrismaClient();

function makeToken() {
  return crypto.randomBytes(6).toString("hex");
}

async function main() {
  console.log("Seeding Vivaah Studio database...");

  // 1. Templates
  const lavender = await prisma.template.upsert({
    where: { slug: "royal-lavender" },
    update: {},
    create: {
      slug: "royal-lavender",
      name: "Royal Lavender Floral",
      tagline: "Wisteria blooms, royal plum & antique gold",
      description:
        "Inspired by twilight palace courtyards with hand-drawn lavender botanicals, a wax-sealed envelope opening, and warm gilded serif typography.",
      previewImage: "/images/couple-hero.png",
      primaryColor: "#4A2C5E",
      accentColor: "#C8A252",
      bgColor: "#F8F4FC",
      sortOrder: 1,
      configJson: JSON.stringify({
        envelopeStyle: "royal-seal",
        floralMotif: "wisteria",
      }),
    },
  });

  const sage = await prisma.template.upsert({
    where: { slug: "elegant-sage" },
    update: {},
    create: {
      slug: "elegant-sage",
      name: "Elegant Sage Green",
      tagline: "Eucalyptus wreaths, ivory linen & champagne gold",
      description:
        "A serene botanical celebration blending soft mist sage, deep eucalyptus typography, olive sprigs, and refined editorial minimalism.",
      previewImage: "/images/couple-garden.png",
      primaryColor: "#2E4A3E",
      accentColor: "#BFA065",
      bgColor: "#F3F7F4",
      sortOrder: 2,
      configJson: JSON.stringify({
        envelopeStyle: "botanical-seal",
        floralMotif: "eucalyptus",
      }),
    },
  });

  const peach = await prisma.template.upsert({
    where: { slug: "luxury-peach" },
    update: {},
    create: {
      slug: "luxury-peach",
      name: "Luxury Peach and Gold",
      tagline: "Blush lotus petals, rosewood & gilded warmth",
      description:
        "Opulent modern Indian warmth pairing soft blush peach silk, deep rosewood maroon headings, and luminous gold foil borders.",
      previewImage: "/images/event-ceremony.png",
      primaryColor: "#6B2D38",
      accentColor: "#C9974A",
      bgColor: "#FEF6F2",
      sortOrder: 3,
      configJson: JSON.stringify({
        envelopeStyle: "foil-seal",
        floralMotif: "lotus",
      }),
    },
  });

  // 2. Pricing Plans
  const silverPlan = await prisma.pricingPlan.upsert({
    where: { slug: "silver-bliss" },
    update: {},
    create: {
      slug: "silver-bliss",
      name: "Silver Bliss",
      description: "Everything you need for an unforgettable digital invitation.",
      priceInr: 1999,
      billingLabel: "One-time",
      isPopular: false,
      sortOrder: 1,
      featuresJson: JSON.stringify([
        "Animated envelope opening & curtain reveal",
        "Up to 3 wedding events with Google Maps",
        "Live wedding countdown & Save the Date",
        "Photo gallery (up to 8 images)",
        "WhatsApp share link & copy button",
        "Basic RSVP collection",
      ]),
    },
  });

  const royalPlan = await prisma.pricingPlan.upsert({
    where: { slug: "royal-gold" },
    update: {},
    create: {
      slug: "royal-gold",
      name: "Royal Gold",
      description: "Our most loved plan for multi-event Indian weddings.",
      priceInr: 3999,
      billingLabel: "One-time",
      isPopular: true,
      sortOrder: 2,
      featuresJson: JSON.stringify([
        "All 3 luxury templates (switch anytime)",
        "Unlimited wedding events & reordering",
        "Background music (built-in or MP3 upload)",
        "Guest list manager with CSV import",
        "Personalized guest greetings & unique links",
        "Full RSVP dashboard & visit analytics",
        "Custom colors & luxury typography",
      ]),
    },
  });

  await prisma.pricingPlan.upsert({
    where: { slug: "maharaja-bespoke" },
    update: {},
    create: {
      slug: "maharaja-bespoke",
      name: "Maharaja Bespoke",
      description: "Concierge design setup and priority WhatsApp support.",
      priceInr: 6999,
      billingLabel: "One-time",
      isPopular: false,
      sortOrder: 3,
      featuresJson: JSON.stringify([
        "Everything in Royal Gold",
        "Dedicated concierge invitation setup",
        "Custom photo curation & retouching advice",
        "Priority same-day edits & support",
        "Extended 18-month live hosting",
        "Custom color palette crafted for your outfits",
      ]),
    },
  });

  // 3. Users
  const adminHash = await bcrypt.hash("Admin@123", 10);
  const coupleHash = await bcrypt.hash("Couple@123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@vivaah.studio" },
    update: {},
    create: {
      email: "admin@vivaah.studio",
      passwordHash: adminHash,
      name: "Vivaah Studio Owner",
      phone: "+91 98200 10001",
      role: "ADMIN",
      isActive: true,
    },
  });

  const miraUser = await prisma.user.upsert({
    where: { email: "mira@example.com" },
    update: {},
    create: {
      email: "mira@example.com",
      passwordHash: coupleHash,
      name: "Mira & Ishaan",
      phone: "+91 98765 43210",
      role: "CUSTOMER",
      isActive: true,
    },
  });

  const aaravUser = await prisma.user.upsert({
    where: { email: "aarav@example.com" },
    update: {},
    create: {
      email: "aarav@example.com",
      passwordHash: coupleHash,
      name: "Ananya & Aarav",
      phone: "+91 98111 22334",
      role: "CUSTOMER",
      isActive: true,
    },
  });

  const kavyaUser = await prisma.user.upsert({
    where: { email: "kavya@example.com" },
    update: {},
    create: {
      email: "kavya@example.com",
      passwordHash: coupleHash,
      name: "Kavya & Rohan",
      phone: "+91 98450 77889",
      role: "CUSTOMER",
      isActive: true,
    },
  });

  // 4. Invitation 1: Mira & Ishaan (Royal Lavender Floral)
  const existingMira = await prisma.invitation.findUnique({
    where: { slug: "mira-and-ishaan" },
  });

  if (!existingMira) {
    const miraInvite = await prisma.invitation.create({
      data: {
        userId: miraUser.id,
        templateId: lavender.id,
        slug: "mira-and-ishaan",
        isPublished: true,
        isActive: true,
        brideName: "Mira Kapoor",
        groomName: "Ishaan Malhotra",
        brideParents: "Daughter of Mrs. Sunita & Mr. Rajesh Kapoor",
        groomParents: "Son of Mrs. Meera & Mr. Vikram Malhotra",
        heroTitle: "The Wedding Celebration",
        welcomeMessage:
          "Together with our families, we warmly invite you to join us in celebrating the beginning of our forever.",
        familyMessage:
          "With the blessings of our grandparents and parents, we look forward to welcoming you with love, laughter, and dancing under the Udaipur sky.",
        storyText:
          "What began as a chance conversation over filter coffee at a friend's art exhibition turned into four unforgettable years of spontaneous road trips, Sunday pancakes, and endless laughter. Now, we are ready for our favorite adventure yet.",
        weddingDate: new Date("2027-02-14T11:30:00+05:30"),
        venueName: "The Oberoi Udaivilas Courtyard",
        venueAddress: "Haridasji Ki Magri, Mulla Talai, Udaipur, Rajasthan 313001",
        venueCity: "Udaipur, Rajasthan",
        googleMapsUrl: "https://maps.google.com/?q=The+Oberoi+Udaivilas+Udaipur",
        mapEmbedUrl:
          "https://www.openstreetmap.org/export/embed.html?bbox=73.662%2C24.571%2C73.682%2C24.584&layer=mapnik&marker=24.5775%2C73.672",
        heroImage: "/images/couple-hero.png",
        backgroundImage: "/images/couple-garden.png",
        musicTitle: "Royal Harp Romance (Synth)",
        musicUrl: "builtin://harp-romance",
        musicEnabled: true,
        headingFont: "Playfair Display",
        scriptFont: "Great Vibes",
        bodyFont: "Plus Jakarta Sans",
        allowPlusOnes: true,
        maxGuestsPerRsvp: 6,
        visitCount: 142,
      },
    });

    await prisma.weddingEvent.createMany({
      data: [
        {
          invitationId: miraInvite.id,
          title: "Haldi Ceremony",
          date: "February 13, 2027",
          startTime: "10:00 AM",
          endTime: "1:00 PM",
          venueName: "Lotus Pool Terrace",
          address: "The Oberoi Udaivilas, Udaipur",
          description:
            "A sun-drenched morning filled with turmeric blessings, marigold showers, dhol beats, and fresh mango lassi.",
          imageUrl: "/images/event-ceremony.png",
          mapsUrl: "https://maps.google.com/?q=The+Oberoi+Udaivilas+Udaipur",
          dressCode: "Shades of Sunshine Yellow & Ivory",
          sortOrder: 1,
        },
        {
          invitationId: miraInvite.id,
          title: "Mehendi & High Tea",
          date: "February 13, 2027",
          startTime: "3:30 PM",
          endTime: "6:30 PM",
          venueName: "Saffron Garden Lawn",
          address: "The Oberoi Udaivilas, Udaipur",
          description:
            "Intricate henna artistry, acoustic folk melodies, handcrafted mocktails, and pastel floral swings overlooking Lake Pichola.",
          imageUrl: "/images/couple-garden.png",
          mapsUrl: "https://maps.google.com/?q=Lake+Pichola+Udaipur",
          dressCode: "Pastel Florals & Festive Kurta Sets",
          sortOrder: 2,
        },
        {
          invitationId: miraInvite.id,
          title: "Sangeet Night",
          date: "February 13, 2027",
          startTime: "8:00 PM",
          endTime: "12:30 AM",
          venueName: "The Grand Chandni Courtyard",
          address: "The Oberoi Udaivilas, Udaipur",
          description:
            "An evening of dazzling performances, heartfelt toasts, champagne towers, and dancing beneath a canopy of fairy lights.",
          imageUrl: "/images/event-reception.png",
          mapsUrl: "https://maps.google.com/?q=The+Oberoi+Udaivilas+Udaipur",
          dressCode: "Glamorous Cocktail & Shimmering Ethnic",
          sortOrder: 3,
        },
        {
          invitationId: miraInvite.id,
          title: "Royal Wedding Ceremony",
          date: "February 14, 2027",
          startTime: "11:30 AM",
          endTime: "2:30 PM",
          venueName: "Heritage Dome Mandap",
          address: "The Oberoi Udaivilas, Udaipur",
          description:
            "Baraat procession followed by the sacred varmala and saat pheras surrounded by fresh lavender, jasmine, and family blessings.",
          imageUrl: "/images/couple-hero.png",
          mapsUrl: "https://maps.google.com/?q=The+Oberoi+Udaivilas+Udaipur",
          dressCode: "Traditional Royal Pastels",
          sortOrder: 4,
        },
        {
          invitationId: miraInvite.id,
          title: "Candlelit Reception",
          date: "February 14, 2027",
          startTime: "7:30 PM",
          endTime: "11:30 PM",
          venueName: "Pichola Lakeside Pavilion",
          address: "The Oberoi Udaivilas, Udaipur",
          description:
            "A celebratory dinner beneath the stars featuring curated regional cuisine, live jazz, and warm memories with our dearest ones.",
          imageUrl: "/images/event-reception.png",
          mapsUrl: "https://maps.google.com/?q=Lake+Pichola+Udaipur",
          dressCode: "Black Tie & Couture Indian",
          sortOrder: 5,
        },
      ],
    });

    await prisma.mediaUpload.createMany({
      data: [
        {
          invitationId: miraInvite.id,
          userId: miraUser.id,
          kind: "GALLERY",
          url: "/images/couple-hero.png",
          caption: "Our palace portrait in Udaipur",
          sortOrder: 1,
        },
        {
          invitationId: miraInvite.id,
          userId: miraUser.id,
          kind: "GALLERY",
          url: "/images/couple-garden.png",
          caption: "Golden hour walks in the rose garden",
          sortOrder: 2,
        },
        {
          invitationId: miraInvite.id,
          userId: miraUser.id,
          kind: "GALLERY",
          url: "/images/event-ceremony.png",
          caption: "Marigolds, jasmine & sacred rituals",
          sortOrder: 3,
        },
        {
          invitationId: miraInvite.id,
          userId: miraUser.id,
          kind: "GALLERY",
          url: "/images/event-reception.png",
          caption: "Nights glowing with fairy lights & love",
          sortOrder: 4,
        },
      ],
    });

    const g1 = await prisma.guest.create({
      data: {
        invitationId: miraInvite.id,
        name: "Sharma Family",
        phone: "919820112233",
        email: "sharma.family@example.com",
        inviteToken: makeToken(),
        groupLabel: "Bride's Family",
        greeting: "Dearest Sharma Family",
        status: "RESPONDED",
        maxPartySize: 4,
        visitCount: 5,
        lastVisitedAt: new Date(),
      },
    });

    const g2 = await prisma.guest.create({
      data: {
        invitationId: miraInvite.id,
        name: "Dr. Ritu & Vivek Nair",
        phone: "919811223344",
        email: "ritu.nair@example.com",
        inviteToken: makeToken(),
        groupLabel: "Friends",
        greeting: "Dear Ritu & Vivek",
        status: "OPENED",
        maxPartySize: 2,
        visitCount: 2,
        lastVisitedAt: new Date(),
      },
    });

    await prisma.guest.create({
      data: {
        invitationId: miraInvite.id,
        name: "Mehta Uncle & Aunty",
        phone: "919845667788",
        inviteToken: makeToken(),
        groupLabel: "Groom's Family",
        greeting: "Respected Mehta Uncle & Aunty",
        status: "SENT",
        maxPartySize: 3,
        visitCount: 0,
      },
    });

    await prisma.guest.create({
      data: {
        invitationId: miraInvite.id,
        name: "Priya & Dev Joshi",
        phone: "919900112233",
        inviteToken: makeToken(),
        groupLabel: "College Friends",
        greeting: "Hey Priya & Dev!",
        status: "PENDING",
        maxPartySize: 2,
        visitCount: 0,
      },
    });

    await prisma.rsvpResponse.createMany({
      data: [
        {
          invitationId: miraInvite.id,
          guestId: g1.id,
          guestName: "Sharma Family",
          phone: "919820112233",
          attendance: "ATTENDING",
          partySize: 4,
          message: "So overjoyed for both of you! Cannot wait to dance at the Sangeet!",
          dietaryNote: "Vegetarian",
        },
        {
          invitationId: miraInvite.id,
          guestId: g2.id,
          guestName: "Dr. Ritu & Vivek Nair",
          phone: "919811223344",
          attendance: "ATTENDING",
          partySize: 2,
          message: "Flight tickets booked for Udaipur. Congratulations Mira & Ishaan!",
          dietaryNote: "No restrictions",
        },
        {
          invitationId: miraInvite.id,
          guestName: "Siddharth Verma",
          attendance: "MAYBE",
          partySize: 1,
          message: "Confirming my work travel next week — really hoping to make it for the wedding!",
        },
      ],
    });

    await prisma.purchase.create({
      data: {
        userId: miraUser.id,
        planId: royalPlan.id,
        invitationId: miraInvite.id,
        amountInr: royalPlan.priceInr,
        status: "PAID",
        reference: "VIV-2026-1042",
        notes: "Paid via UPI",
      },
    });
  }

  // 5. Invitation 2: Ananya & Aarav (Luxury Peach and Gold)
  const existingAarav = await prisma.invitation.findUnique({
    where: { slug: "ananya-and-aarav" },
  });

  if (!existingAarav) {
    const aaravInvite = await prisma.invitation.create({
      data: {
        userId: aaravUser.id,
        templateId: peach.id,
        slug: "ananya-and-aarav",
        isPublished: true,
        isActive: true,
        brideName: "Ananya Deshmukh",
        groomName: "Aarav Singhania",
        brideParents: "Daughter of Mrs. Pooja & Mr. Sandeep Deshmukh",
        groomParents: "Son of Mrs. Kavita & Mr. Arvind Singhania",
        heroTitle: "Shubh Vivaah",
        welcomeMessage:
          "With hearts full of gratitude and joy, we invite you to celebrate our union amidst marigold blossoms and timeless traditions.",
        familyMessage:
          "Your blessings make our celebration complete. Please join us in Jaipur for a weekend of warmth and festivity.",
        weddingDate: new Date("2027-03-08T17:00:00+05:30"),
        venueName: "Rambagh Palace Gardens",
        venueAddress: "Bhawani Singh Road, Rambagh, Jaipur, Rajasthan 302005",
        venueCity: "Jaipur, Rajasthan",
        googleMapsUrl: "https://maps.google.com/?q=Rambagh+Palace+Jaipur",
        mapEmbedUrl:
          "https://www.openstreetmap.org/export/embed.html?bbox=75.798%2C26.892%2C75.818%2C26.904&layer=mapnik&marker=26.8982%2C75.8081",
        heroImage: "/images/event-ceremony.png",
        backgroundImage: "/images/event-reception.png",
        musicTitle: "Golden Sitar Meditation (Synth)",
        musicUrl: "builtin://golden-sitar",
        musicEnabled: true,
        headingFont: "Cormorant Garamond",
        scriptFont: "Great Vibes",
        bodyFont: "Plus Jakarta Sans",
        visitCount: 89,
      },
    });

    await prisma.weddingEvent.createMany({
      data: [
        {
          invitationId: aaravInvite.id,
          title: "Haldi & Phoolon Ki Holi",
          date: "March 7, 2027",
          startTime: "10:30 AM",
          venueName: "Suryavanshi Courtyard",
          address: "Rambagh Palace, Jaipur",
          description: "Playful floral showers, golden turmeric blessings, and festive brunch.",
          imageUrl: "/images/event-ceremony.png",
          dressCode: "Warm Marigold & Cream",
          sortOrder: 1,
        },
        {
          invitationId: aaravInvite.id,
          title: "Royal Pheras",
          date: "March 8, 2027",
          startTime: "5:00 PM",
          venueName: "Jaipur Heritage Lawn",
          address: "Rambagh Palace, Jaipur",
          description: "Sacred sunset wedding ceremony surrounded by heritage arches.",
          imageUrl: "/images/couple-hero.png",
          dressCode: "Blush Peach, Ivory & Gold",
          sortOrder: 2,
        },
        {
          invitationId: aaravInvite.id,
          title: "Grand Gala Reception",
          date: "March 8, 2027",
          startTime: "8:30 PM",
          venueName: "The Palace Ballroom",
          address: "Rambagh Palace, Jaipur",
          description: "Cocktails, live orchestra, and royal Rajasthani hospitality.",
          imageUrl: "/images/event-reception.png",
          dressCode: "Regal Formal",
          sortOrder: 3,
        },
      ],
    });

    await prisma.mediaUpload.createMany({
      data: [
        {
          invitationId: aaravInvite.id,
          userId: aaravUser.id,
          kind: "GALLERY",
          url: "/images/event-ceremony.png",
          caption: "Mandap blessings",
          sortOrder: 1,
        },
        {
          invitationId: aaravInvite.id,
          userId: aaravUser.id,
          kind: "GALLERY",
          url: "/images/event-reception.png",
          caption: "An evening of candlelight",
          sortOrder: 2,
        },
        {
          invitationId: aaravInvite.id,
          userId: aaravUser.id,
          kind: "GALLERY",
          url: "/images/couple-hero.png",
          caption: "Together forever",
          sortOrder: 3,
        },
      ],
    });

    await prisma.purchase.create({
      data: {
        userId: aaravUser.id,
        planId: silverPlan.id,
        invitationId: aaravInvite.id,
        amountInr: silverPlan.priceInr,
        status: "PAID",
        reference: "VIV-2026-1089",
        notes: "Paid via Card",
      },
    });
  }

  // 6. Invitation 3: Kavya & Rohan (Elegant Sage Green)
  const existingKavya = await prisma.invitation.findUnique({
    where: { slug: "kavya-and-rohan" },
  });

  if (!existingKavya) {
    const kavyaInvite = await prisma.invitation.create({
      data: {
        userId: kavyaUser.id,
        templateId: sage.id,
        slug: "kavya-and-rohan",
        isPublished: true,
        isActive: true,
        brideName: "Kavya Iyer",
        groomName: "Rohan Chatterjee",
        brideParents: "Daughter of Mrs. Lakshmi & Mr. Subramanian Iyer",
        groomParents: "Son of Mrs. Debjani & Mr. Sourav Chatterjee",
        heroTitle: "Save Our Date",
        welcomeMessage:
          "Amidst lush eucalyptus gardens and serene morning breeze, we invite you to celebrate love, laughter, and two cultures becoming one.",
        familyMessage:
          "We would be deeply honored to share this intimate garden celebration with our closest family and friends.",
        weddingDate: new Date("2027-04-18T10:30:00+05:30"),
        venueName: "Taj West End Gardens",
        venueAddress: "25 Race Course Road, Bengaluru, Karnataka 560001",
        venueCity: "Bengaluru, Karnataka",
        googleMapsUrl: "https://maps.google.com/?q=Taj+West+End+Bengaluru",
        mapEmbedUrl:
          "https://www.openstreetmap.org/export/embed.html?bbox=77.575%2C12.980%2C77.595%2C12.990&layer=mapnik&marker=12.9845%2C77.5849",
        heroImage: "/images/couple-garden.png",
        backgroundImage: "/images/couple-garden.png",
        musicTitle: "Shehnai & Tanpura Breeze (Synth)",
        musicUrl: "builtin://indian-dawn",
        musicEnabled: true,
        headingFont: "Cormorant Garamond",
        scriptFont: "Great Vibes",
        bodyFont: "Plus Jakarta Sans",
        visitCount: 64,
      },
    });

    await prisma.weddingEvent.createMany({
      data: [
        {
          invitationId: kavyaInvite.id,
          title: "Garden Muhurtham",
          date: "April 18, 2027",
          startTime: "10:30 AM",
          venueName: "Banyan Tree Lawn",
          address: "Taj West End, Bengaluru",
          description: "A serene South Indian & Bengali fusion ceremony under century-old trees.",
          imageUrl: "/images/couple-garden.png",
          dressCode: "Sage Green, Ivory & Gold",
          sortOrder: 1,
        },
        {
          invitationId: kavyaInvite.id,
          title: "Sadhya & Champagne Brunch",
          date: "April 18, 2027",
          startTime: "1:00 PM",
          venueName: "The Glasshouse Veranda",
          address: "Taj West End, Bengaluru",
          description: "A celebratory afternoon feast with acoustic sitar & warm conversations.",
          imageUrl: "/images/event-reception.png",
          dressCode: "Relaxed Festive Chic",
          sortOrder: 2,
        },
      ],
    });

    await prisma.mediaUpload.createMany({
      data: [
        {
          invitationId: kavyaInvite.id,
          userId: kavyaUser.id,
          kind: "GALLERY",
          url: "/images/couple-garden.png",
          caption: "Walks in the botanical courtyard",
          sortOrder: 1,
        },
        {
          invitationId: kavyaInvite.id,
          userId: kavyaUser.id,
          kind: "GALLERY",
          url: "/images/couple-hero.png",
          caption: "Portraits of joy",
          sortOrder: 2,
        },
      ],
    });

    await prisma.purchase.create({
      data: {
        userId: kavyaUser.id,
        planId: royalPlan.id,
        invitationId: kavyaInvite.id,
        amountInr: royalPlan.priceInr,
        status: "PAID",
        reference: "VIV-2026-1102",
        notes: "Paid via Bank Transfer",
      },
    });
  }

  // 7. Support Requests
  const existingSupport = await prisma.supportRequest.count();
  if (existingSupport === 0) {
    await prisma.supportRequest.createMany({
      data: [
        {
          userId: miraUser.id,
          name: "Mira Kapoor",
          email: "mira@example.com",
          phone: "+91 98765 43210",
          subject: "Custom domain enquiry",
          message: "Hi team! Could we connect miraandishaan.com to our invitation next month?",
          status: "OPEN",
        },
        {
          name: "Vikram & Neha Joshi",
          email: "neha.joshi@example.com",
          phone: "+91 97111 44556",
          subject: "Maharaja Bespoke package inquiry",
          message: "We have 4 days of wedding celebrations in Goa and would love concierge setup.",
          status: "IN_PROGRESS",
          adminNote: "Sent brochure over WhatsApp, awaiting confirmation.",
        },
      ],
    });
  }

  console.log("Seed complete!");
  console.log("Admin login:    admin@vivaah.studio / Admin@123");
  console.log("Customer login: mira@example.com / Couple@123");
  console.log("Live invites:   /invite/mira-and-ishaan, /invite/ananya-and-aarav, /invite/kavya-and-rohan");
  void admin;
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
