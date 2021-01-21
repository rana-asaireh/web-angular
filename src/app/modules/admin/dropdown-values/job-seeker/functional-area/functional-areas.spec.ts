import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FunctionalAreasComponent } from './functional-areas.component';

describe('FunctionalAreasComponent', () => {
	let component: FunctionalAreasComponent;
	let fixture: ComponentFixture<FunctionalAreasComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [FunctionalAreasComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(FunctionalAreasComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
