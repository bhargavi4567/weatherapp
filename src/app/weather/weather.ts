import { Component, Input, OnInit, OnChanges, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WeatherService, WeatherData } from '../services/weather.service';

@Component({
  selector: 'app-weather',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './weather.html',
  styleUrls: ['./weather.css']
})
export class WeatherComponent implements OnInit, OnChanges {
  @Input() city: string = '';
  weather: WeatherData | null = null;
  isLoading = false;
  error = '';

  constructor(private weatherService: WeatherService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    // Don't load on init - wait for @Input to be set via ngOnChanges
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['city']) {
      console.log('City changed to:', changes['city'].currentValue);
      // Load weather when city changes (including initial value)
      if (changes['city'].currentValue && changes['city'].currentValue !== 'N/A') {
        this.loadWeather();
      } else {
        this.weather = null;
        this.error = 'Weather unavailable for this country.';
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    }
  }

  loadWeather() {
    if (!this.city || this.city === 'N/A') {
      this.weather = null;
      this.error = 'Weather unavailable for this country.';
      this.isLoading = false;
      this.cdr.markForCheck();
      return;
    }

    console.log('Loading weather for city:', this.city);
    this.isLoading = true;
    this.error = '';

    const subscription = this.weatherService.getWeatherByCity(this.city).subscribe({
      next: (data) => {
        console.log('Weather data received:', data);
        if (data && data.main) {
          this.weather = data;
          console.log('Weather set successfully');
        } else {
          this.weather = null;
          this.error = 'Weather data not found.';
          console.log('Weather data is empty or invalid');
        }
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('WEATHER ERROR - Full error object:', err);
        this.weather = null;
        this.error = 'Failed to load weather data.';
        this.isLoading = false;
        this.cdr.markForCheck();
        console.error('Error loading weather:', err);
      },
      complete: () => {
        console.log('Weather API call completed');
      }
    });
    console.log('Subscription created:', subscription);
  }

  getWeatherIconUrl(iconCode: string): string {
    return 'https://openweathermap.org/img/wn/' + iconCode + '@2x.png';
  }
}