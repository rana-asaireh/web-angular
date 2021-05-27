import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChartActionComponent } from './chart-action.component';

describe('ChartActionComponent', () => {
	let component: ChartActionComponent;
	let fixture: ComponentFixture<ChartActionComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ChartActionComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ChartActionComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
