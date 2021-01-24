import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, Subscriber } from 'rxjs';
import { apiPaths } from '../../../../shared/api-paths';
import { map } from 'rxjs/operators';
@Injectable({
	providedIn: 'root',
})
export class ThemeService {
	httpOptions = {
		headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
	};
	settingsObservable: Observable<any>;
	settingsObservableSubscriber: Subscriber<any> | null = null;
	constructor(private http: HttpClient) {
		this.settingsObservable = new Observable(subscriber => {
			this.getTheme().subscribe(theme => {
				localStorage.setItem('theme', theme);
				subscriber.next(theme);
				this.settingsObservableSubscriber = subscriber;
			});
		});
	}

	/**
	 * get theme settings
	 * @return Observable
	 */
	getTheme(): Observable<any> {
		return this.http.get(apiPaths.settings.getTheme, this.httpOptions).pipe(
			map((themeData: any) => {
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
				this.httpOptions,
			)
			.pipe(
				map((themeData: any) => {
					return themeData;
				}),
			);
	}

	loadLogo(fileKey: string): Observable<any> {
		return this.http.get(apiPaths.files.getFile.replace('{file_key}', fileKey), {
			responseType: 'blob',
		});
	}
}
