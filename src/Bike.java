public class Bike extends Transport {

    private static final double EMISSION_FACTOR = 0.103;

    public Bike(double distance) {
        super(distance);
    }

    @Override
    public String getCategory() {
        return "Motorcycle";
    }

    @Override
    public double calculateEmission() {
        return getDistance() * EMISSION_FACTOR;
    }
}
