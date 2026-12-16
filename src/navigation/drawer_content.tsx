import { DrawerContentComponentProps, DrawerContentScrollView, DrawerItem, DrawerItemList } from "@react-navigation/drawer";
import { useTests } from "../provider/test_provider";
import { ActivityIndicator, Text } from "react-native";
import { TestSummary } from "../data/tests";
import { pickOne } from "../utils/pick_one";

export default function DrawerContent(props: DrawerContentComponentProps){
    const context = useTests();

    return(
        <DrawerContentScrollView {...props}>
            <DrawerItemList {...props}/>
            {context?.loading && <ActivityIndicator />}
            <Text style={{ paddingLeft: 15, marginBottom: 4, fontFamily: 'Barlow_400Regular' }}>Akcje</Text>
            {context?.tests && context?.tests.length > 0 && 
                <DrawerItem 
                    key="random_test"
                    label="Losowy test"
                    labelStyle={{ fontFamily: 'Barlow_400Regular'}}
                    onPress={() => {
                        const randomTest = pickOne(context?.tests ?? []);
                        props.navigation.navigate('Main', {
                            screen: 'Quiz',
                            params: {testId: randomTest?.id}
                        })
                        props.navigation.closeDrawer();
                    }}
                />
            }
            <DrawerItem
                key="load_newest_test"
                label="Pobierz najnowsze testy"
                labelStyle={{ fontFamily: 'Barlow_400Regular'}}
                onPress={() => {
                    context?.reload();
                    props.navigation.closeDrawer();
                }}
            />
            <Text style={{ paddingLeft: 15, marginBottom: 4, fontFamily: 'Barlow_400Regular' }}>Testy</Text>
            {context?.tests?.map((test: TestSummary) => 
                <DrawerItem
                    key={test.id}
                    label={test.name}
                    labelStyle={{ fontFamily: 'Barlow_400Regular'}}
                    onPress={() => {
                        props.navigation.navigate('Main', {
                            screen: 'Quiz',
                            params: {testId: test.id}
                        })
                        props.navigation.closeDrawer();
                    }
                    }
                >
                </DrawerItem>
            )}
        </DrawerContentScrollView>
    )
}