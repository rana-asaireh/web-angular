import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { Theme, ThemeColors } from '@shared/models/theme.model';
import { COLORS } from '@shared/constants/website-settings';

@Injectable({
	providedIn: 'root',
})
export class ThemeService {
	private themeObservable = new BehaviorSubject<any>({});
	themeObservable$ = this.themeObservable.asObservable();

	constructor(private http: HttpClient) {}

	/**
	 * Update theme settings
	 * @return Observable
	 */
	updateTheme(data: any): Observable<any> {
		return this.http
			.put(apiPaths.settings.updateTheme, {
				logo: data.fileName || data.logo,
				favicon: data.favicon,
				primary_color: data.primaryColor,
				secondary_color: data.secondaryColor,
				heading_color: data.headingColor,
				text_color: data.textColor,
			})
			.pipe(
				map((themeData: any) => {
					this.applyTheme(themeData);
					return themeData;
				}),
			);
	}

	propagateThemeObservable(themeData: Theme): void {
		this.themeObservable.next(themeData);
	}

	setColor(color: string, opacity: number): string {
		const opacity1 = Math.round(Math.min(Math.max(opacity || 1, 0), 1) * 255);
		return color + opacity1.toString(16).toUpperCase();
	}

	applyTheme(themeData: Theme): void {
		document.documentElement.style.setProperty(COLORS.primary, themeData.primary_color);
		document.documentElement.style.setProperty(COLORS.secondary, themeData.secondary_color);
		document.documentElement.style.setProperty(COLORS.headings, themeData.heading_color);
		document.documentElement.style.setProperty(COLORS.bodyColor, themeData.text_color);
		document.documentElement.style.setProperty(COLORS.primary100, this.setColor(themeData.primary_color, 0.1));
		document.documentElement.style.setProperty(COLORS.primary300, this.setColor(themeData.primary_color, 0.3));
	}

	getSystemColors(): ThemeColors {
		const documentElement = getComputedStyle(document.documentElement);
		const properties = ['primary', 'text', 'heading', 'secondary'];
		return properties.reduce((themeColors, property) => {
			themeColors[`${property}_color`] = documentElement.getPropertyValue(`--${property}`);
			return themeColors;
		}, {} as ThemeColors);
	}
}
