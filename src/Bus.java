public class Bus extends Transport {

    private static final double EMISSION_FACTOR = 0.089;

    public Bus(double distance) {
        super(distance);
    }

    @Override
    public String getCategory() {
        return "Bus";
    }

    @Override
    public double calculateEmission() {
        return getDistance() * EMISSION_FACTOR;
    }
}
