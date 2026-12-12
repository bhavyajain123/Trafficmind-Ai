class ModelVersioning:


    def next_version(self, existing_versions):

        if not existing_versions:
            return "v1"

        version_numbers=[]


        for item in existing_versions:
            version = item.get("version", "v0")

            try:
                number = int(version.replace("v", ""))
                version_numbers.append(number)
            except ValueError:
                continue

        next_number = max(version_numbers) + 1 if version_numbers else 1
        return f"v{next_number}"

def compare_versions(
        self,
        version_one,
        version_two
):


    first=int(version_one.replace("v",""))
    second=int(version_two.replace("v",""))



    if first> second:
        return 1

    if first<second:
        return -1


    return 0

if __name__=="__main__":
    manager=ModelVersioning()


    versions=[
        {"version":"v1"},
        {"version":"v2"},
        {"version":"v3"}
    ]


    print(
        "Next Version:",
        manager.next_version(versions)
    )


    print(
        "Version comparison:",
        manager.compare_versions("v3","v2"))