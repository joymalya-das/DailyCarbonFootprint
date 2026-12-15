import java.util.Scanner;

public class Main {

    public static void main(String[] args) {

        Scanner sc = new Scanner(System.in);

        CarbonFootprintCalculator calculator =
                new CarbonFootprintCalculator();

        CarbonReport report = new CarbonReport();

        System.out.println("\n");
        System.out.println("========================================");
        System.out.println("   DAILY CARBON FOOTPRINT CALCULATOR");
        System.out.println("========================================");

        System.out.println("\nEnter your daily activity details:");

        // TRANSPORTATION MODULE

        System.out.println("\n--- TRANSPORTATION ---");

        double carDistance =
                InputUtil.getDouble(
                    "Car distance (km): ");

        double bikeDistance =
                InputUtil.getDouble(
                    "Motorcycle distance (km): ");

        double busDistance =
                InputUtil.getDouble(
                    "Bus distance (km): ");

        calculator.addSource(new Car(carDistance));
        calculator.addSource(new Bike(bikeDistance));
        calculator.addSource(new Bus(busDistance));


        // ELECTRICITY MODULE

        System.out.println("\n--- ELECTRICITY ---");

        double electricityUnits =
                InputUtil.getDouble(
                    "Daily electricity consumption (kWh): ");

        calculator.addSource(
                new Electricity(electricityUnits));


        // FOOD MODULE

        System.out.println("\n--- FOOD HABITS ---");

        System.out.println("1. Vegetarian");
        System.out.println("2. Mixed diet");
        System.out.println("3. High meat consumption");

        String dietType;

        while (true) {

            int choice = InputUtil.getInt(
                    "Select your diet (1-3): ");

            switch (choice) {

                case 1:
                    dietType = "vegetarian";
                    break;

                case 2:
                    dietType = "mixed";
                    break;

                case 3:
                    dietType = "high meat";
                    break;

                default:
                    System.out.println(
                        "Invalid choice! Try again.");
                    continue;
            }

            break;
        }

        calculator.addSource(new Food(dietType));


        // LIFESTYLE MODULE

        System.out.println("\n--- LIFESTYLE AND WASTE ---");

        System.out.println("1. Low waste");
        System.out.println("2. Medium waste");
        System.out.println("3. High waste");

        String wasteLevel;

        while (true) {

            int choice = InputUtil.getInt(
                    "Select waste level (1-3): ");

            switch (choice) {

                case 1:
                    wasteLevel = "low";
                    break;

                case 2:
                    wasteLevel = "medium";
                    break;

                case 3:
                    wasteLevel = "high";
                    break;

                default:
                    System.out.println(
                        "Invalid choice! Try again.");
                    continue;
            }

            break;
        }

        calculator.addSource(new Lifestyle(wasteLevel));


        // GENERATE FINAL REPORT

        report.generateReport(calculator);

        System.out.println("\nThank you for using our application!");

        sc.close();
    }
}
