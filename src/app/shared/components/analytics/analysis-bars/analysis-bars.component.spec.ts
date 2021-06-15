import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AnalysisBarsComponent } from './analysis-bars.component';

describe('AnalysisBarsComponent', () => {
	let component: AnalysisBarsComponent;
	let fixture: ComponentFixture<AnalysisBarsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AnalysisBarsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AnalysisBarsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
