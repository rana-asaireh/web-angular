import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ScrollLazyLoadingComponent } from './scroll-lazy-loading-wrapper.component';

describe('ScrollLazyLoadingComponent', () => {
	let component: ScrollLazyLoadingComponent;
	let fixture: ComponentFixture<ScrollLazyLoadingComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ScrollLazyLoadingComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ScrollLazyLoadingComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
