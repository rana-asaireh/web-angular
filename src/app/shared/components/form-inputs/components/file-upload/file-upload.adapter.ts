import { HttpRequest, HttpClient, HttpEventType} from "@angular/common/http";
import { catchError, map } from "rxjs/operators";
import { Observable, of } from "rxjs";
import { FilePickerAdapter, UploadStatus, FilePreviewModel} from "ngx-awesome-uploader";
import { apiPaths } from '../../../../api-paths';

export class FileUploadAdapter extends FilePickerAdapter {
    uploadProgress = 0;

    constructor(private http: HttpClient) {
        super();
    }

    public uploadFile(fileItem: FilePreviewModel): any {
        const form = new FormData();
        form.append("file", fileItem.file);
        const api = apiPaths.files.upload;
        const req = new HttpRequest("POST", api, form, { reportProgress: true });

        return this.http.request(req).pipe(
            map((res: any): any => {
                if (res?.type === HttpEventType.Response) {
                    const responseFromBackend = res.body;
                    return {
                        body: responseFromBackend,
                        status: UploadStatus.UPLOADED
                    };
                }
                else if (res.type === HttpEventType.UploadProgress) {
                    this.uploadProgress = +Math.round((100 * res.loaded) / res.total);
                    return {
                        status: UploadStatus.IN_PROGRESS,
                        progress: this.uploadProgress
                    };
                }
            }),
            catchError(er => {
                console.log(er);
                return of({ status: UploadStatus.ERROR, body: er });
            })
        );
    }

    public removeFile(fileItem: FilePreviewModel): Observable<any> {
        const id = 50;
        const res = fileItem.uploadResponse;
        const removeApi = "";
        return this.http.post(removeApi, { id });
    }
}
