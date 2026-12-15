public class Food implements EmissionSource {

    private String dietType;

    public Food(String dietType) {
        if (dietType == null) {
            throw new IllegalArgumentException(
                "Diet type cannot be null."
            );
        }

        this.dietType = dietType.toLowerCase().trim();

        if (!this.dietType.equals("vegetarian")
                && !this.dietType.equals("mixed")
                && !this.dietType.equals("high meat")) {
            throw new IllegalArgumentException(
                "Invalid diet type."
            );
        }
    }

    public String getDietType() {
        return dietType;
    }

    @Override
    public String getCategory() {
        return "Food";
    }

    @Override
    public double calculateEmission() {

        switch (dietType) {

            case "vegetarian":
                return 2.0;

            case "mixed":
                return 3.5;

            case "high meat":
                return 5.0;

            default:
                return 0.0;
        }
    }
}
