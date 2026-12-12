import os
import xml.etree.ElementTree as ET


class RouteGenerator:

    def __init__(self):
        self.routes = {}

    def add_route(self, route_id, edges):

        if not edges:
            raise ValueError("Route must contain edges")

        self.routes[route_id] = edges

        return route_id

    def get_route(self, route_id):

        return self.routes.get(route_id)

    def save_routes(self, output_file):

        root = ET.Element("routes")

        vehicle_type = ET.SubElement(
            root,
            "vType",
            {
                "id": "DEFAULT_VEHTYPE",
                "vClass": "passenger",
                "accel": "2.6",
                "decel": "4.5",
                "maxSpeed": "13.9"
            }
        )

        for route_id, edges in self.routes.items():

            ET.SubElement(
                root,
                "route",
                {
                    "id": route_id,
                    "edges": " ".join(edges)
                }
            )

        os.makedirs(
            os.path.dirname(output_file) or ".",
            exist_ok=True
        )

        tree = ET.ElementTree(root)

        ET.indent(tree, space="    ")

        tree.write(
            output_file,
            encoding="utf-8",
            xml_declaration=True
        )

        return output_file