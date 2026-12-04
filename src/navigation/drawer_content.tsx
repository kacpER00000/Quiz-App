import { DrawerContentComponentProps, DrawerContentScrollView, DrawerItem, DrawerItemList } from "@react-navigation/drawer";
import { TESTS } from "../data/tests";

export default function DrawerContent(props: DrawerContentComponentProps){
    return(
        <DrawerContentScrollView {...props}>
            <DrawerItemList {...props}/>
            {TESTS.map((test) => 
                <DrawerItem
                    key={test.id}
                    label={test.name}
                    labelStyle={{ fontFamily: 'Barlow_400Regular'}}
                    onPress={() => {
                        props.navigation.navigate('Main', {
                            screen: 'Quiz',
                            params: {testId: test.id}
                        })
                        props.navigation.closeDrawer();3
                    }
                    }
                >
                </DrawerItem>
            )}
        </DrawerContentScrollView>
    )
}