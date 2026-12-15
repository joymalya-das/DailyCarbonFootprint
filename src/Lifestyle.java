
public class Lifestyle implements EmissionSource {

    private String wasteLevel;

    public Lifestyle(String wasteLevel) {

        if (wasteLevel == null) {
            throw new IllegalArgumentException(
                "Waste level cannot be null."
            );
        }

        this.wasteLevel = wasteLevel.toLowerCase().trim();

        if (!this.wasteLevel.equals("low")
                && !this.wasteLevel.equals("medium")
                && !this.wasteLevel.equals("high")) {
            throw new IllegalArgumentException(
                "Invalid waste level."
            );
        }
    }

    @Override
    public String getCategory() {
        return "Lifestyle and Waste";
    }

    @Override
    public double calculateEmission() {

        switch (wasteLevel) {

            case "low":
                return 0.5;

            case "medium":
                return 1.0;

            case "high":
                return 2.0;

            default:
                return 0.0;
        }
    }
}
