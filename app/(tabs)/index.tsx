import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

const LATITUDE = 14.0667;
const LONGITUDE = 120.6333;
const LOCATION_LABEL = 'NASUGBU BATANGAS, PH';

const WEATHER_CODE_MAP: Record<number, string> = {
  0: 'Clear Sky',
  1: 'Mainly Clear',
  2: 'Partly Cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Fog',
  51: 'Light Drizzle',
  53: 'Drizzle',
  55: 'Dense Drizzle',
  61: 'Light Rain',
  63: 'Rain',
  65: 'Heavy Rain',
  71: 'Light Snow',
  80: 'Rain Showers',
  95: 'Thunderstorm',
};

function getWeatherLabel(code: number): string {
  return WEATHER_CODE_MAP[code] || 'Partly Cloudy';
}

type WeatherData = {
  temperature: number;
  humidity: number;
  wind: number;
  condition: string;
};

export default function App() {
  const [now, setNow] = useState<Date>(new Date());
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loadingWeather, setLoadingWeather] = useState<boolean>(true);
  const [weatherError, setWeatherError] = useState<boolean>(false);

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchWeather = useCallback(async () => {
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${LATITUDE}&longitude=${LONGITUDE}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`;

      const response = await fetch(url);
      const data = await response.json();

      setWeather({
        temperature: Math.round(data.current.temperature_2m),
        humidity: Math.round(data.current.relative_humidity_2m),
        wind: Math.round(data.current.wind_speed_10m),
        condition: getWeatherLabel(data.current.weather_code),
      });

      setWeatherError(false);
    } catch (e) {
      setWeatherError(true);
    } finally {
      setLoadingWeather(false);
    }
  }, []);

  useEffect(() => {
    fetchWeather();
    const interval = setInterval(fetchWeather, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchWeather]);

  const timeString = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const dateString = now.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <LinearGradient colors={['#4A0E17', '#2A080C']} style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <StatusBar barStyle="light-content" />

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.mainContent}>
            <View style={styles.locationBadge}>
              <Ionicons name="location" size={16} color="#D4AF37" />
              <Text style={styles.locationText}>{LOCATION_LABEL}</Text>
            </View>

            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <Ionicons name="time" size={16} color="#D4AF37" />
                <Text style={styles.cardHeaderText}>CURRENT TIME</Text>
              </View>

              <Text style={styles.timeText}>{timeString}</Text>

              <View style={styles.dateRow}>
                <Ionicons name="calendar" size={14} color="#A3A3A3" />
                <Text style={styles.dateText}>{dateString}</Text>
              </View>
            </View>

            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <Ionicons
                  name="partly-sunny"
                  size={16}
                  color="#D4AF37"
                />
                <Text style={styles.cardHeaderText}>
                  WEATHER UPDATES
                </Text>
              </View>

              {loadingWeather ? (
                <ActivityIndicator
                  color="#FFFFFF"
                  style={styles.loader}
                />
              ) : weatherError || !weather ? (
                <Text style={styles.errorText}>
                  Unable to load weather
                </Text>
              ) : (
                <>
                  <Text style={styles.tempText}>
                    {weather.temperature}°C
                  </Text>

                  <Text style={styles.conditionText}>
                    {weather.condition}
                  </Text>

                  <View style={styles.statsBox}>
                    <View style={styles.statItem}>
                      <Text style={styles.statLabel}>
                        HUMIDITY
                      </Text>
                      <Text style={styles.statValue}>
                        {weather.humidity}%
                      </Text>
                    </View>

                    <View style={styles.statDivider} />

                    <View style={styles.statItem}>
                      <Text style={styles.statLabel}>WIND</Text>
                      <Text style={styles.statValue}>
                        {weather.wind} km/h
                      </Text>
                    </View>
                  </View>
                </>
              )}
            </View>

            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <MaterialCommunityIcons
                  name="atom"
                  size={16}
                  color="#D4AF37"
                />
                <Text style={styles.cardHeaderText}>
                  REACT NATIVE
                </Text>
              </View>

              <Text style={styles.brandText}>SIR MAGS</Text>
            </View>
          </View>

          <View style={styles.footerRow}>
            <MaterialCommunityIcons
              name="atom"
              size={12}
              color="#D4AF37"
            />
            <Text style={styles.footerText}>
              REACT NATIVE • LIVE MONITORS
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 10,
    alignItems: 'center',
  },

  mainContent: {
    width: '100%',
  },

  locationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginBottom: 24,
  },

  locationText: {
    color: '#f8f8f6',
    fontWeight: '700',
    fontSize: 13,
    letterSpacing: 0.5,
    marginLeft: 6,
  },

  card: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderRadius: 18,
    padding: 20,
    marginBottom: 20,
  },

  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },

  cardHeaderText: {
    color: '#D4AF37',
    fontWeight: '700',
    fontSize: 12,
    letterSpacing: 0.8,
    marginLeft: 8,
  },

  timeText: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: '700',
    marginBottom: 8,
  },

  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  dateText: {
    color: '#A3A3A3',
    fontSize: 13,
    marginLeft: 6,
  },

  tempText: {
    color: '#FFFFFF',
    fontSize: 44,
    fontWeight: '700',
  },

  conditionText: {
    color: '#FFFFFF',
    fontSize: 16,
    marginBottom: 16,
  },

  statsBox: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 14,
    paddingVertical: 14,
  },

  statItem: {
    flex: 1,
    alignItems: 'center',
  },

  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },

  statLabel: {
    color: '#A3A3A3',
    fontSize: 11,
    letterSpacing: 0.5,
    marginBottom: 4,
  },

  statValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  loader: {
    marginVertical: 12,
  },

  errorText: {
    color: '#A3A3A3',
    fontSize: 14,
  },

  brandText: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 1,
    width: '100%',
    textAlign: 'center',
  },

  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    paddingBottom: 10,
  },

  footerText: {
    color: '#D4AF37',
    fontSize: 11,
    letterSpacing: 0.8,
    marginLeft: 6,
  },
});