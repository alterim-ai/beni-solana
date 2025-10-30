"use client";
import { useRouter } from "next/navigation";
import { useContext, useEffect, useState } from "react";
import Web3Context from "@/contexts/Web3Context";
import { setCookieValue } from "@/utils/cookie";

export default function Home() {
  const web3Context = useContext(Web3Context);
  const [checkConnection, setCheckConnection] = useState(false);

  useEffect(() => {
    if (checkConnection) {
      if (web3Context?.address) {
        handleSignIn();
      }
    }
  }, [checkConnection, web3Context?.address]);

  const handleSignIn = async () => {
    try {
      if (web3Context?.address) {
        // Already connected
        fetch(`/api/auth/nonce?walletAddress=${web3Context?.getAddress()}`)
          .then((response) => response.json())
          .then(async (data) => {
            const message = data.message;
            web3Context?.signMessage!(message).then((signature) => {
              console.log("Signature:", signature);
              fetch(`/api/auth/verify`, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  walletAddress: web3Context?.getAddress(),
                  signature: signature,
                }),
              }).then((response) => {
                response.json().then((data) => {
                  if (data.token) {
                    setCookieValue("beni_auth_token", data.token, 7);
                    router.push("/beni");
                  } else {
                    alert("Authentication failed. Please try again.");
                  }
                });
              });
            });
          });
      } else {
        web3Context?.connect();
        setCheckConnection(true);
      }
      //const result = await web3Context?.connect();
      /*if (!result) {
        alert("Connection failed. Please try again.");
        return;
      }*/
      //console.log(web3Context?.address);
      //router.push("/beni");
      /*
      fetch(`/api/auth/nonce?walletAddress=${web3Context?.getAddress()}`)
        .then((response) => response.json())
        .then(async (data) => {
          const message = data.message;
          web3Context?.signMessage!(message).then((signature) => {
            console.log("Signature:", signature);
            fetch(`/api/auth/verify`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                walletAddress: web3Context?.getAddress(),
                signature: signature,
              }),
            }).then((response) => {
              response.json().then((data) => {
                if (data.token) {
                  setCookieValue("beni_auth_token", data.token, 7);
                  router.push("/beni");
                } else {
                  alert("Authentication failed. Please try again.");
                }
              });
            });
          });
        });*/

      //router.push("/beni");
    } catch (error) {
      console.error("Sign in failed:", error);
      alert("Sign in failed. Please try again.");
    }
  };

  const router = useRouter();
  return (
    <div className="h-screen w-screen bg-[url('https://alterim-beni-dev.s3.us-east-1.amazonaws.com/assets/login_bg.png')]">
      <div
        className="w-[340px] bg-gray-50 md:w-[530px] h-[367px] rounded-[54px] mx-auto my-auto left-0 right-0 top-0 bottom-0 absolute flex flex-col items-center justify-center border-white border-[1px]"
        style={{
          boxShadow: "0px 4px 10px rgba(0, 0, 0, 0.1)",
        }}
      >
        <img
          src="https://alterim-beni-dev.s3.us-east-1.amazonaws.com/assets/beni_logo_purple.png"
          className="w-[254px] mb-[43px]"
        />

        <button
          onClick={() => {
            handleSignIn();
          }}
          className="cursor-pointer w-[220px] h-[43px] rounded-[12px] bg-[#5820FF] hover:bg-[#4e1cd1] text-white text-[18px] font-medium mb-[12px]"
        >
          Meet Beni
        </button>
        <a
          href="/tutorial"
          className="text-center flex items-center justify-center bg-white hover:bg-[#f0f0f0] cursor-pointer w-[220px] h-[43px] rounded-[12px] border border-solid border-[#00000044] text-[#2F2C37] text-[18px] font-medium"
        >
          Enter as guest
        </a>
      </div>
    </div>
  );
}
