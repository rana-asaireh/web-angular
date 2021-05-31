import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FoldersDetailsComponent } from './folders-details.component';

describe('FoldersDetailsComponent', () => {
	let component: FoldersDetailsComponent;
	let fixture: ComponentFixture<FoldersDetailsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [FoldersDetailsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(FoldersDetailsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
