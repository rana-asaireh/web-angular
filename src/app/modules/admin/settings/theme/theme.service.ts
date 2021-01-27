import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { apiPaths } from '../../../../shared/api-paths';
import { map } from 'rxjs/operators';
import { Theme } from '../../../../shared/models/theme.model';
import {COLORS} from '../../../../shared/constants';

@Injectable({
	providedIn: 'root',
})
export class ThemeService {

	private themeObservable = new BehaviorSubject<any>({});
	themeObservable$ = this.themeObservable.asObservable();

	constructor(private http: HttpClient) {
	}

	/**
	 * get theme settings
	 * @return Observable
	 */
	getTheme(): Observable<Theme> {
		return this.http.get(apiPaths.settings.getTheme).pipe(
			map((themeData: any) => {
				this.propagateThemeObservable(themeData);
				return themeData;
			}),
		);
	}

	/**
	 * Update theme settings
	 * @return Observable
	 */
	updateTheme(data: any): Observable<any> {
		return this.http
			.put(
				apiPaths.settings.updateTheme,
				{
					logo: data.fileName,
					primary_color: data.primaryColor,
					secondary_color: data.secondaryColor,
					heading_color: data.headingColor,
					text_color: data.textColor,
				},
			)
			.pipe(
				map((themeData: any) => {
					this.propagateThemeObservable(themeData);
					this.applyTheme(themeData);
					return themeData;
				}),
			);
	}

	propagateThemeObservable(themeData: Theme) :void {
		this.themeObservable.next(themeData);
	}

	applyTheme(themeData: Theme) : void {
		document.documentElement.style.setProperty(COLORS.primary, themeData.primary_color);
		document.documentElement.style.setProperty(COLORS.secondary, themeData.secondary_color);
		document.documentElement.style.setProperty(COLORS.headings, themeData.heading_color);
		document.documentElement.style.setProperty(COLORS.bodyColor, themeData.text_color);
	}

	loadLogo(fileKey: string): Observable<any> {
		return this.http.get(apiPaths.files.getFile.replace('{file_key}', fileKey), {
			responseType: 'blob',
		});
	}
}
