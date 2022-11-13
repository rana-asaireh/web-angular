import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StagesBuilderComponent } from './stages-builder.component';

describe('StagesBuilderComponent', () => {
	let component: StagesBuilderComponent;
	let fixture: ComponentFixture<StagesBuilderComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [StagesBuilderComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(StagesBuilderComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
