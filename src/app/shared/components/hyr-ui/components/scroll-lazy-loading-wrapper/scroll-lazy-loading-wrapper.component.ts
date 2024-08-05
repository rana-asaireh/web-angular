import { AfterViewInit, Component, ContentChild, Input, NgZone, OnDestroy, OnInit, TemplateRef } from '@angular/core';
import { LAZY_LOADING_SECTION } from '@shared/constants/general';
import { ApiItesmData } from '@shared/models/lazy-loading-modal';
import { Subject, fromEvent, takeUntil } from 'rxjs';

@Component({
	selector: 'hyr-scroll-lazy-loading-wrapper',
	templateUrl: './scroll-lazy-loading-wrapper.component.html',
	styleUrls: ['./scroll-lazy-loading-wrapper.component.scss'],
})
export class ScrollLazyLoadingComponent implements OnInit, AfterViewInit, OnDestroy {
	@ContentChild('contentTemplate') contentTemplate!: TemplateRef<any>;
	@Input() apiData: ApiItesmData = {};
	// regarding to this blog we follow this solution , mainly to avoid the danger of host-listeners
	// from  Change Detection  get triggered multiple times.
	// https://blog.simplified.courses/the-danger-of-angular-host-listeners/
	private readonly destroy$$ = new Subject<void>();
	constructor(private readonly ngZone: NgZone) {
		this.ngZone.runOutsideAngular(() => {
			fromEvent(document, 'scroll')
				.pipe(takeUntil(this.destroy$$))
				.subscribe(() => {
					this.ngZone.run(() => {
						this.checkActiveSection();
					});
				});
		});
	}

	ngOnInit(): void {
		this.checkInitialLoading();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.checkActiveSection();
		});
	}

	isElementWillBeInViewport(element: HTMLElement) {
		// check if the element is going to be in viewport before 200 px
		const rect = element.getBoundingClientRect();
		const windowHeight = window.innerHeight || document.documentElement.clientHeight;
		return rect.bottom < windowHeight + 200;
	}

	checkActiveSection(): void {
		const sections = document.getElementsByClassName(LAZY_LOADING_SECTION);
		const activeSection = Array.prototype.slice.call(sections).find(section => {
			const sectionName = section?.getAttribute('sectionName');
			const sectionApiData = this.apiData[sectionName];
			return sectionApiData && !sectionApiData?.isCalled && this.isElementWillBeInViewport(section);
		}) as HTMLElement;

		const activeSectionName = activeSection?.getAttribute('sectionName');
		if (!activeSectionName) {
			return;
		}
		const activeSectionData = this.apiData[activeSectionName];
		if (activeSectionName && activeSectionData && !activeSectionData.isCalled) {
			this.callAPI({ sectionName: activeSectionName });
		}
		if (activeSectionData.isLastSection || this.isAllAPIsCalled()) {
			this.destroy$$.next();
		}
	}

	callAPI({ sectionName }: { sectionName: string }): void {
		this.apiData[sectionName].isCalled = !this.apiData[sectionName].isCalled;
		this.apiData[sectionName].isLoading = true;
		// TODO:implement calling api
		setTimeout(() => {
			this.apiData[sectionName].isLoading = false;
			this.apiData[sectionName].data = {};
		}, 5000);
	}

	checkInitialLoading(): void {
		Object.keys(this.apiData).forEach(sectionName => {
			if (this.apiData[sectionName].isInitialLoading) {
				this.callAPI({ sectionName });
			}
		});
	}

	isAllAPIsCalled(): boolean {
		return !Object.values(this.apiData).some(item => !item.isCalled);
	}

	ngOnDestroy(): void {
		this.destroy$$.next();
	}
}
