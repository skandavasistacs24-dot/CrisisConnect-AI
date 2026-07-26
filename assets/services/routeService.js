export async function getRoute(originLat, originLng, destLat, destLng) {

    try {

        const response = await fetch(

`https://router.project-osrm.org/route/v1/driving/${originLng},${originLat};${destLng},${destLat}?overview=full&geometries=geojson`

        );

        const data = await response.json();

        if (!data.routes.length) {

            return null;

        }

        const route = data.routes[0];

        return {

            distance: (route.distance / 1000).toFixed(1),

            duration: Math.ceil(route.duration / 60),

            coordinates: route.geometry.coordinates

        };

    }

    catch (error) {

        console.error(error);

        return null;

    }

}