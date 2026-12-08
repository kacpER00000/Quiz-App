import { DrawerContentComponentProps, DrawerContentScrollView, DrawerItem, DrawerItemList } from "@react-navigation/drawer";
import { useTests } from "../provider/test_provider";
import { ActivityIndicator } from "react-native";
import { TestSummary } from "../data/tests";

export default function DrawerContent(props: DrawerContentComponentProps){
    const context = useTests();

    return(
        <DrawerContentScrollView {...props}>
            <DrawerItemList {...props}/>
            {context?.loading && <ActivityIndicator />}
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