public class Electricity implements EmissionSource {

    private double unitsConsumed;

    private static final double EMISSION_FACTOR = 0.716;

    public Electricity(double unitsConsumed) {
        setUnitsConsumed(unitsConsumed);
    }

    public double getUnitsConsumed() {
        return unitsConsumed;
    }

    public void setUnitsConsumed(double unitsConsumed) {
        if (unitsConsumed < 0) {
            throw new IllegalArgumentException(
                "Electricity consumption cannot be negative."
            );
        }

        this.unitsConsumed = unitsConsumed;
    }

    @Override
    public String getCategory() {
        return "Electricity";
    }

    @Override
    public double calculateEmission() {
        return unitsConsumed * EMISSION_FACTOR;
    }
}
