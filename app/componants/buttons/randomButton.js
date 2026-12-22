import { Ionicons } from '@expo/vector-icons';
import { Text, TouchableOpacity } from 'react-native';
import { useTheme } from '../../../ThemeContext';

export default function RandomButton({ onPress }) {
    const { theme } = useTheme();
    return (
        <TouchableOpacity
            onPress={onPress}
            style={{ backgroundColor: '#CC0000', borderRadius: 40, flexDirection: 'row', alignItems: 'center', padding: 10, position: 'relative' }}>
            <Ionicons name="shuffle-outline" style={{ marginHorizontal: 10 }} color={"white"} size={50} />
            <Text style={{ position: 'absolute', left: 0, right: 0, textAlign: 'center', color: 'white', textTransform: 'uppercase', fontWeight: 'bold' }}>Avoir un Pokémon aléatoire</Text>
        </TouchableOpacity>
    );
}
