public class CarbonReport {

    public void generateReport(
            CarbonFootprintCalculator calculator) {

        System.out.println("\n");
        System.out.println("======================================");
        System.out.println("       DAILY CARBON FOOTPRINT");
        System.out.println("======================================");

        System.out.printf("%-25s %12s%n",
                "CATEGORY", "CO2e (kg)");

        System.out.println("--------------------------------------");

        for (EmissionSource source : calculator.getSources()) {

            System.out.printf("%-25s %12.2f%n",
                    source.getCategory(),
                    source.calculateEmission());
        }

        System.out.println("--------------------------------------");

        double total = calculator.calculateTotalEmission();

        System.out.printf("%-25s %12.2f%n",
                "TOTAL EMISSION", total);

        System.out.println("======================================");

        System.out.println("\nEnvironmental Assessment:");

        if (total < 3) {
            System.out.println(
                "Relatively low estimated daily footprint."
            );
        }
        else if (total < 7) {
            System.out.println(
                "Moderate estimated daily footprint."
            );
        }
        else {
            System.out.println(
                "High estimated daily footprint."
            );
        }

        showSuggestions(calculator);

        System.out.println("\nNote: All values are estimates.");
        System.out.println("======================================");
    }

    private void showSuggestions(
            CarbonFootprintCalculator calculator) {

        System.out.println("\nSuggestions to Reduce Emissions:");

        if (calculator.getCategoryEmission("Car") > 0) {
            System.out.println(
                "- Consider carpooling or public transport."
            );
        }

        if (calculator.getCategoryEmission("Electricity") > 2) {
            System.out.println(
                "- Switch off unused electrical appliances."
            );
        }

        if (calculator.getCategoryEmission("Food") > 3) {
            System.out.println(
                "- Consider including more plant-based meals."
            );
        }

        if (calculator.getCategoryEmission(
                "Lifestyle and Waste") > 1) {
            System.out.println(
                "- Reduce waste and practice recycling."
            );
        }

        if (calculator.getCategoryEmission("Bus") > 0) {
            System.out.println(
                "- Prefer efficient public transportation."
            );
        }
    }
}
