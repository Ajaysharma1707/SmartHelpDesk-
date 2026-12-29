package Problem;
import java.util.Arrays;
import java.util.Scanner;
public class Array {
	public static void main(String[] args) {
		Scanner sc=new Scanner(System.in);
		int n=sc.nextInt();
		int[]arr=new int[n];
		for(int i=0;i<n;i++) {
			arr[i]=sc.nextInt();
		}
//		int[]sum=new int[n];
//		int j=0;
//		for(int i=arr.length-1;i>=0;i--) {
//			sum[j++]=arr[i];
		int l=0;
		int r=arr.length-1;
		while(l<r) {
			int temp=arr[l];
			arr[l]=arr[r];
			arr[r]=temp;
			l++;
			r--;
		}
		System.out.println(Arrays.toString(arr));
	
	}

}
