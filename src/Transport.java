public abstract class Transport implements EmissionSource {

    private double distance;

    public Transport(double distance) {
        if (distance < 0) {
            throw new IllegalArgumentException(
                "Distance cannot be negative."
            );
        }
        this.distance = distance;
    }

    public double getDistance() {
        return distance;
    }

    public void setDistance(double distance) {
        if (distance < 0) {
            throw new IllegalArgumentException(
                "Distance cannot be negative."
            );
        }
        this.distance = distance;
    }
}
