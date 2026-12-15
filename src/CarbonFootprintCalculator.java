
import java.util.ArrayList;
import java.util.List;

public class CarbonFootprintCalculator {

    private List<EmissionSource> sources;

    public CarbonFootprintCalculator() {
        sources = new ArrayList<>();
    }

    public void addSource(EmissionSource source) {
        if (source == null) {
            throw new IllegalArgumentException(
                "Emission source cannot be null."
            );
        }

        sources.add(source);
    }

    public double calculateTotalEmission() {

        double total = 0;

        for (EmissionSource source : sources) {
            total += source.calculateEmission();
        }

        return total;
    }

    public List<EmissionSource> getSources() {
        return new ArrayList<>(sources);
    }

    public double getCategoryEmission(String category) {

        double total = 0;

        for (EmissionSource source : sources) {

            if (source.getCategory().equalsIgnoreCase(category)) {
                total += source.calculateEmission();
            }
        }

        return total;
    }
}
