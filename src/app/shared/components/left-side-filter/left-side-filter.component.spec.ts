import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { HttpClientModule } from '@angular/common/http';
import { LeftSideFilterComponent } from './left-side-filter.component';

describe('LeftSideFilterComponent', () => {
	let component: LeftSideFilterComponent;
	let fixture: ComponentFixture<LeftSideFilterComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [LeftSideFilterComponent],
			imports: [TranslateModule.forRoot(), HttpClientModule],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(LeftSideFilterComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
