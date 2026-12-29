package Problem;
import java.util.Arrays;
import java.util.Scanner;

public class Swap {

	public static void main(String[] args) {
		Scanner sc=new Scanner(System.in);
		int n=sc.nextInt();
		int[]arr=new int[n];
		for(int i=0;i<n;i++) {
			arr[i]=sc.nextInt();
		}
		int l=0;
		int r=arr.length-1;
		while(l<r) {
			if(arr[l]%2!=0 && arr[r]%2!=0) {
				int temp=arr[l];
				arr[l]=arr[r];
				arr[r]=temp;
				l++;
				r--;
			}
			if(arr[l]%2==0) {
				l++;
			}
			if(arr[r]%2==0) {
				r--;
			}

		}
		System.out.println(Arrays.toString(arr));
	}

}
