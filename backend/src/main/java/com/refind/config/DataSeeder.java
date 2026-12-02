package com.refind.config;

import com.refind.model.*;
import com.refind.repository.ItemRepository;
import com.refind.repository.UserRepository;
import com.refind.service.MatchingService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final ItemRepository itemRepository;
    private final PasswordEncoder passwordEncoder;
    private final MatchingService matchingService;
    private final boolean seedEnabled;

    public DataSeeder(
            UserRepository userRepository,
            ItemRepository itemRepository,
            PasswordEncoder passwordEncoder,
            MatchingService matchingService,
            @Value("${refind.seed.enabled:true}") boolean seedEnabled) {
        this.userRepository = userRepository;
        this.itemRepository = itemRepository;
        this.passwordEncoder = passwordEncoder;
        this.matchingService = matchingService;
        this.seedEnabled = seedEnabled;
    }

    @Override
    public void run(String... args) {
        if (!seedEnabled) {
            return;
        }
        try {
            if (userRepository.count() > 0) {
                backfillSampleImagesIfMissing();
                return;
            }
            User admin = createUser("Alex Morgan", "admin@refind.app", "Admin@1234", "San Francisco", Role.ADMIN);
            User alice = createUser("Alice Chen", "alice@refind.app", "Password@123", "San Francisco", Role.USER);
            User bob = createUser("Bob Patel", "bob@refind.app", "Password@123", "San Francisco", Role.USER);

            Item lostLaptop = createItem(alice, ItemType.LOST, "Silver MacBook Pro 14-inch",
                    ItemCategory.ELECTRONICS,
                    "Silver MacBook Pro 14-inch in a charcoal felt sleeve, lost near the main transit terminal.",
                    "Serial ends in 9K2M; has a small blue sticker inside lid",
                    "What sticker is inside the laptop lid?",
                    "Salesforce Transit Center, Gate 4", "San Francisco",
                    LocalDate.now().minusDays(2), "18:30",
                    List.of("/uploads/samples/macbook.svg"));

            Item foundLaptop = createItem(bob, ItemType.FOUND, "MacBook Pro 14 Silver with Sleeve",
                    ItemCategory.ELECTRONICS,
                    "Found a silver MacBook Pro 14-inch inside a dark charcoal sleeve on a bench near Gate 4.",
                    "Battery at 42%, blue sticker visible inside",
                    "What color sticker is inside the lid?",
                    "Salesforce Transit Center", "San Francisco",
                    LocalDate.now().minusDays(2), "19:15",
                    List.of("/uploads/samples/macbook.svg"));

            createItem(alice, ItemType.LOST, "Brown Leather Bifold Wallet",
                    ItemCategory.WALLETS_BAGS,
                    "Classic brown full-grain leather wallet lost around Ferry Building farmers market.",
                    "Contains transit card and library card",
                    "Which transit card is inside the wallet?",
                    "Ferry Building Plaza", "San Francisco",
                    LocalDate.now().minusDays(4), "11:00",
                    List.of("/uploads/samples/wallet.svg"));

            createItem(bob, ItemType.FOUND, "Set of Car & House Keys with Brass Tag",
                    ItemCategory.KEYS,
                    "Found a keyring with two brass house keys and a black Honda key fob near Embarcadero.",
                    "Keychain has engraved initials R.K.",
                    "What initials are engraved on the brass tag?",
                    "Embarcadero Station", "San Francisco",
                    LocalDate.now().minusDays(1), "08:45",
                    List.of("/uploads/samples/keys.svg"));

            createItem(admin, ItemType.FOUND, "Navy Blue AirPods Pro Case",
                    ItemCategory.ACCESSORIES,
                    "AirPods Pro 2nd gen in a navy silicone case found at Union Square seating area.",
                    "Left earbud has minor scuff mark",
                    "What color is the silicone protective case?",
                    "Union Square", "San Francisco",
                    LocalDate.now().minusDays(3), "14:20",
                    List.of("/uploads/samples/airpods.svg"));

            matchingService.evaluateMatchesForItem(lostLaptop);
            matchingService.evaluateMatchesForItem(foundLaptop);
            log.info("Seeded ReFind development users and sample lost/found reports.");
        } catch (Exception ex) {
            log.warn("Skipping development data seeding (MongoDB may be unavailable): {}", ex.getMessage());
        }
    }

    private User createUser(String name, String email, String rawPassword, String city, Role role) {
        User u = new User();
        u.setFullName(name);
        u.setEmail(email);
        u.setPasswordHash(passwordEncoder.encode(rawPassword));
        u.setCity(city);
        u.setRole(role);
        return userRepository.save(u);
    }

    private Item createItem(
            User reporter, ItemType type, String title, ItemCategory category,
            String description, String privateDetails, String question,
            String location, String city, LocalDate date, String time, List<String> imageUrls) {
        Item item = new Item();
        item.setReporterId(reporter.getId());
        item.setReporterName(reporter.getFullName());
        item.setType(type);
        item.setStatus(ItemStatus.ACTIVE);
        item.setTitle(title);
        item.setCategory(category);
        item.setDescription(description);
        item.setPrivateIdentifyingDetails(privateDetails);
        item.setVerificationQuestion(question);
        item.setLocation(location);
        item.setCity(city);
        item.setIncidentDate(date);
        item.setApproximateTime(time);
        item.setImageUrls(imageUrls);
        return itemRepository.save(item);
    }

    private void backfillSampleImagesIfMissing() {
        List<Item> all = itemRepository.findAll();
        for (Item item : all) {
            if (item.getImageUrls() != null && !item.getImageUrls().isEmpty()) continue;
            String title = item.getTitle() != null ? item.getTitle().toLowerCase() : "";
            if (title.contains("macbook")) {
                item.setImageUrls(List.of("/uploads/samples/macbook.svg"));
                itemRepository.save(item);
            } else if (title.contains("wallet")) {
                item.setImageUrls(List.of("/uploads/samples/wallet.svg"));
                itemRepository.save(item);
            } else if (title.contains("key")) {
                item.setImageUrls(List.of("/uploads/samples/keys.svg"));
                itemRepository.save(item);
            } else if (title.contains("airpods")) {
                item.setImageUrls(List.of("/uploads/samples/airpods.svg"));
                itemRepository.save(item);
            }
        }
    }
}
