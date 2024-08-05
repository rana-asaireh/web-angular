import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FadeCardWrapperComponent } from './fade-card-wrapper.component';

describe('FadeCardWrapperComponent', () => {
	let component: FadeCardWrapperComponent;
	let fixture: ComponentFixture<FadeCardWrapperComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [FadeCardWrapperComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(FadeCardWrapperComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
