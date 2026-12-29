package Problem;

import java.util.Arrays;
import java.util.Scanner;

public class Reverse {

	public static void main(String[] args) {
		Scanner sc=new Scanner(System.in);
		int n=sc.nextInt();
		int[]arr=new int[n];
		for(int i=0;i<n;i++) {
			arr[i]=sc.nextInt();
		}
		int k=2;
		int[]res=new int[n];
		int j=0;
		for(int i=n-k;i<n;i++) {
			res[j++]=arr[i];
		}
		for(int i=0;i<n-k;i++) {
			res[j++]=arr[i];
		}
		System.out.println(Arrays.toString(res));

	}

}
