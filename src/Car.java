public class Car extends Transport {

    private static final double EMISSION_FACTOR = 0.192;

    public Car(double distance) {
        super(distance);
    }

    @Override
    public String getCategory() {
        return "Car";
    }

    @Override
    public double calculateEmission() {
        return getDistance() * EMISSION_FACTOR;
    }
}
